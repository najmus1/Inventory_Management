from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from decimal import Decimal

from database import get_db
from models import Product, Customer, Order
from schemas import DashboardStats, LowStockProduct

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

LOW_STOCK_THRESHOLD = 10


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    # Total counts
    total_products = (await db.execute(func.count(Product.id))).scalar() or 0
    total_customers = (await db.execute(func.count(Customer.id))).scalar() or 0
    total_orders = (await db.execute(func.count(Order.id))).scalar() or 0

    # Total revenue (sum of all order totals)
    revenue_result = await db.execute(select(func.sum(Order.total_amount)))
    total_revenue = revenue_result.scalar() or Decimal("0.00")

    # Low stock products (quantity <= threshold)
    low_stock_result = await db.execute(
        select(Product)
        .where(Product.quantity <= LOW_STOCK_THRESHOLD)
        .order_by(Product.quantity.asc())
        .limit(10)
    )
    low_stock = low_stock_result.scalars().all()

    return DashboardStats(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        total_revenue=total_revenue,
        low_stock_products=[
            LowStockProduct(id=p.id, name=p.name, sku=p.sku, quantity=p.quantity)
            for p in low_stock
        ]
    )
