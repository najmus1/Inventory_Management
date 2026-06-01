# InvenTrack — Inventory & Order Management System

A production-ready, fully containerized full-stack application for managing **Products**, **Customers**, and **Orders**.

**Stack:** React + Vite · FastAPI · PostgreSQL · Docker Compose

---

## 🚀 Quick Start (Docker Compose)

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd Inventory_Oder_Management

# 2. Copy and configure environment variables
cp .env.example .env
# Edit .env and set a strong POSTGRES_PASSWORD

# 3. Build and start all services
docker compose up --build

# 4. Open the app
#   Frontend:  http://localhost:3000
#   API docs:  http://localhost:8000/docs
#   API health: http://localhost:8000/health
```

---

## 🏗️ Project Structure

```
├── backend/
│   ├── main.py          # FastAPI app, CORS, router mounts
│   ├── database.py      # SQLAlchemy async engine
│   ├── models.py        # ORM models (Product, Customer, Order, OrderItem)
│   ├── schemas.py       # Pydantic v2 schemas
│   ├── routers/
│   │   ├── products.py  # GET/POST/PUT/DELETE /products
│   │   ├── customers.py # GET/POST/DELETE /customers
│   │   ├── orders.py    # GET/POST/DELETE /orders (with business logic)
│   │   └── dashboard.py # GET /dashboard/stats
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios API clients
│   │   ├── components/  # Sidebar, Modal, StatCard, UI primitives
│   │   ├── pages/       # Dashboard, Products, Customers, Orders
│   │   ├── App.jsx      # Router + layout
│   │   └── index.css    # Design system (dark theme, glassmorphism)
│   ├── Dockerfile       # Multi-stage: node build → nginx serve
│   └── nginx.conf       # SPA routing + gzip + caching
│
├── docker-compose.yml   # 3-service orchestration
├── .env.example         # Environment variable template
└── README.md
```

---

## 🔌 API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/products` | List all products |
| `GET` | `/products/{id}` | Get product by ID |
| `POST` | `/products` | Create product |
| `PUT` | `/products/{id}` | Update product |
| `DELETE` | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/customers` | List all customers |
| `GET` | `/customers/{id}` | Get customer by ID |
| `POST` | `/customers` | Create customer |
| `DELETE` | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/orders` | List all orders |
| `GET` | `/orders/{id}` | Get order with items |
| `POST` | `/orders` | Create order (validates & deducts stock) |
| `DELETE` | `/orders/{id}` | Cancel order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard/stats` | Totals + revenue + low-stock alerts |

📖 **Interactive Swagger UI:** `http://localhost:8000/docs`

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `POSTGRES_USER` | `postgres` | DB username |
| `POSTGRES_PASSWORD` | *(required)* | DB password |
| `POSTGRES_DB` | `inventory_db` | Database name |
| `BACKEND_PORT` | `8000` | Backend host port |
| `FRONTEND_PORT` | `3000` | Frontend host port |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | CORS allowed origins |
| `VITE_API_URL` | `http://localhost:8000` | API URL for frontend (build-time) |

---

## 📋 Business Logic

- ✅ **Unique SKU** — 409 Conflict if duplicate
- ✅ **Unique email** — 409 Conflict if duplicate
- ✅ **No negative stock** — Validated at API + DB level
- ✅ **Stock guard** — 400 if insufficient inventory for order
- ✅ **Auto stock deduction** — Creating an order reduces product quantities
- ✅ **Auto stock restoration** — Cancelling an order restores stock
- ✅ **Auto total calculation** — Backend computes `Σ(qty × unit_price)`

---

## ☁️ Deployment Guide

### Backend → Render

1. Go to [render.com](https://render.com) → **New Web Service**
2. Connect your GitHub repository
3. Set:
   - **Root Directory:** `backend`
   - **Runtime:** Docker
   - **Environment Variables:** copy from `.env.example`
4. Add a **Render PostgreSQL** database (free tier) and copy the `DATABASE_URL`
5. Deploy → copy the public URL (e.g., `https://your-api.onrender.com`)

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Environment Variable:** `VITE_API_URL=https://your-api.onrender.com`
4. Deploy → copy the public URL

### Frontend → Netlify (alternative)

1. Go to [netlify.com](https://netlify.com) → **Add New Site**
2. Connect GitHub repo, set **Base directory:** `frontend`
3. **Build command:** `npm run build`, **Publish directory:** `frontend/dist`
4. Add `VITE_API_URL` in environment variables
5. Add `frontend/public/_redirects`:
   ```
   /*  /index.html  200
   ```

---

## 🐳 Docker Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f backend

# Rebuild after code changes
docker compose up --build

# Stop all services
docker compose down

# Stop and remove volumes (⚠️ deletes database)
docker compose down -v

# Check service health
docker compose ps
```

---

## 💻 Local Development (without Docker)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set DATABASE_URL in .env or shell
export DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:5432/inventory_db"

uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:8000" > .env.local
npm run dev
```
