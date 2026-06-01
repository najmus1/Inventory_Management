import asyncio
import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base, DATABASE_URL
from routers import products, customers, orders, dashboard

logger = logging.getLogger("uvicorn.error")


async def _init_db_with_retry(retries: int = 5, delay: float = 3.0):
    """
    Attempt to create DB tables, retrying on connection failure.
    Runs as a background task AFTER uvicorn has bound to the port.
    """
    from urllib.parse import urlparse
    parsed = urlparse(DATABASE_URL)
    logger.info(f"Connecting to database host: {parsed.hostname}:{parsed.port or 5432}")

    for attempt in range(1, retries + 1):
        try:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            logger.info("✅ Database tables ready.")
            return
        except Exception as exc:
            logger.warning(
                f"DB connection attempt {attempt}/{retries} failed: {exc}. "
                f"Retrying in {delay}s…"
            )
            if attempt < retries:
                await asyncio.sleep(delay)
    logger.error(
        "❌ Could not connect to the database after %d attempts. "
        "Check DATABASE_URL in your Render environment variables.",
        retries,
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    asyncio.create_task(_init_db_with_retry())
    yield
    await engine.dispose()


app = FastAPI(
    title="Inventory & Order Management API",
    description="Production-ready API for managing products, customers, and orders",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow configured origins or all in dev
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(dashboard.router)


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "Inventory & Order Management API"}


@app.get("/health", tags=["Health"])
async def health():
    """Health check — also verifies database connectivity."""
    from sqlalchemy import text
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)[:120]}"
    return {"status": "healthy", "database": db_status}

