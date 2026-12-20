# ShopNest — Lab 12 (Backend & Frontend Connectivity: React 18 + NestJS + Neon PostgreSQL)

Lab 12 builds directly on **Lab 11** and adds full **Backend & Frontend Connectivity** across the React 18 + Vite SPA and the NestJS + TypeORM + Neon PostgreSQL API.

---

## What Was Added in Lab 12

### 1. Backend Connectivity & Complete REST CRUD (`backend/`)
- **CORS & Correlation Headers** (`src/main.ts`): Configurable `FRONTEND_ORIGIN` allowlist, full REST methods (`GET`, `POST`, `PATCH`, `PUT`, `DELETE`, `OPTIONS`), allowed headers (`Content-Type`, `Authorization`, `X-Request-Id`, `X-Client-App`), and exposed `X-Request-Id` for end-to-end request tracing.
- **Health & API Contract Discovery** (`src/health.controller.ts`):
  - `GET /api/health` now returns `dbLatencyMs`, `uptimeSeconds`, `apiVersion: 'lab12-v1'`, and live PostgreSQL table counts.
  - `GET /api/health/endpoints` publishes the REST API contract consumed by the frontend API Console.
- **Full Product CRUD** (`src/products/`): Added `PATCH /api/products/:id` and `DELETE /api/products/:id` (JWT-protected).
- **Review Deletion** (`src/reviews/`): Added `DELETE /api/reviews/:id` (JWT-protected, owner-checked).
- **Order Cancellation** (`src/orders/`): Added `PATCH /api/orders/:id/cancel` (JWT-protected, owner-checked).

### 2. Frontend API Client & Live Connectivity Console (`frontend/`)
- **Structured API Client** (`src/api/shopnestApi.js`):
  - Typed domain modules: `healthApi`, `authApi`, `productsApi`, `cartApi`, `ordersApi`, `reviewsApi`.
  - Automatic `Authorization: Bearer <jwt>` injection, `X-Request-Id` correlation, `AbortController` request timeouts, global 401 session-expiration handling, and live request/response telemetry subscription.
- **API Connectivity Console** (`src/components/ApiConnectivityPanel.jsx`):
  - Toggleable from the Navbar (**API Console** button) to inspect live HTTP requests (`Method`, `Endpoint`, `Status`, `Duration ms`, `X-Request-Id`), PostgreSQL latency/table counts, and the backend REST contract.
- **Full UI-to-DB CRUD Wiring**:
  - Edit (`EditProductModal.jsx`) and Delete products directly from product cards.
  - Delete your own reviews from `ReviewCard.jsx`.
  - Cancel confirmed orders from `OrdersModal.jsx`.

---

## Quick Start

### 1. Configure Environment
Copy `backend/.env.example` to `backend/.env` and set your Neon PostgreSQL connection string:

```env
PORT=3000
FRONTEND_ORIGIN=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000
DATABASE_URL=postgresql://<user>:<password>@<neon-host>/neondb?sslmode=require&channel_binding=require
JWT_SECRET=shopnest-lab12-neon-jwt-secret
```

### 2. Install Dependencies
From `lab12/`:

```bash
npm run install:all
```

### 3. Run in Development Mode (Vite HMR + NestJS API)
```bash
# Terminal 1 — NestJS + Neon PostgreSQL API (http://localhost:3000/api)
npm run dev:backend

# Terminal 2 — React + Vite Dev Server (http://localhost:5173, proxies /api -> :3000)
npm run dev:frontend
```

### 4. Production Full-Stack Build (Single Port `:3000`)
```bash
npm run build
npm start
```
- **React Storefront**: http://localhost:3000/
- **NestJS API**: http://localhost:3000/api
- **PostgreSQL Health**: http://localhost:3000/api/health
- **API Contract**: http://localhost:3000/api/health/endpoints
