# ShopNest — Lab 11 (React Components & State Management + NestJS & Neon PostgreSQL)

Lab 11 extracts **Lab 10 (ShopNest NestJS + Neon Serverless PostgreSQL)** and replaces its monolithic vanilla HTML/DOM storefront with a modular **React 18 + Vite** frontend built around reusable **Component Architecture** and centralized **State Management** (`Context API` + `useReducer` + `useMemo` + controlled `useState` forms).

---

## Project Structure

```text
lab11/
├── package.json                       # Root workspace scripts (install, build, dev)
├── backend/                           # Extracted Lab 10 NestJS + TypeORM + Neon PostgreSQL API
│   ├── .env.example
│   ├── package.json
│   ├── public/                        # Production React build served by NestJS ServeStaticModule
│   └── src/                           # 7-stage NestJS lifecycle + PostgreSQL entities & controllers
└── frontend/                          # React 18 + Vite Component & State Management SPA
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Proxies /api -> localhost:3000 & builds to ../backend/public
    └── src/
        ├── App.jsx                    # Provider composition & declarative modal tree
        ├── main.jsx
        ├── api/
        │   └── shopnestApi.js         # Typed fetch wrapper for NestJS /api/* envelopes
        ├── context/                   # Centralized State Management (Context + useReducer)
        │   ├── NotificationContext.jsx
        │   ├── AuthContext.jsx
        │   ├── ShopContext.jsx
        │   └── CartContext.jsx
        ├── components/                # Modular Reusable React Components
        │   ├── Navbar.jsx
        │   ├── DatabaseBadge.jsx
        │   ├── NotificationBanner.jsx
        │   ├── HeroSection.jsx
        │   ├── StateOverviewBar.jsx   # Live React State Inspector panel
        │   ├── ProductSection.jsx
        │   ├── ProductCard.jsx
        │   ├── ReviewSection.jsx
        │   ├── ReviewCard.jsx
        │   ├── ModalWrapper.jsx
        │   ├── CartModal.jsx
        │   ├── CartItemRow.jsx
        │   ├── CheckoutModal.jsx
        │   ├── LoginModal.jsx
        │   ├── SignupModal.jsx
        │   ├── ReviewModal.jsx
        │   ├── AddProductModal.jsx
        │   ├── OrdersModal.jsx
        │   └── Footer.jsx
        ├── styles/
        │   └── shopnest.css
        └── utils/
            └── formatters.js
```

---

## Component & State Management Architecture

### 1. Centralized State Providers (`Context API` + `useReducer`)

| Context Provider | Hook | Reducer & Derived State Managed |
| --- | --- | --- |
| `NotificationProvider` | `useNotification()` | `useReducer` notification queue (`PUSH_NOTIFICATION`, `DISMISS_NOTIFICATION`) with auto-dismiss timers |
| `AuthProvider` | `useAuth()` | `useReducer` authentication lifecycle (`AUTH_RESTORED`, `AUTH_SUCCESS`, `AUTH_LOGOUT`), JWT `localStorage` persistence, and `GET /api/auth/me` session verification |
| `ShopProvider` | `useShop()` | `useReducer` for `catalog`, `products`, `reviews`, `orders`, `searchQuery` (debounced `useEffect`), `sortBy`, `activeModal`, `dbStatus`, and `useMemo` derived `displayedProducts` & `averageRating` |
| `CartProvider` | `useCart()` | `useReducer` shopping cart (`CART_SET_ITEMS`, `LOCAL_ADD_ITEM`, `LOCAL_UPDATE_QTY`, `LOCAL_REMOVE_ITEM`, `CART_CLEAR`), guest-to-PostgreSQL auto-sync on login, and `useMemo` derived `totalItems`, `cartTotal`, and `quantityByProductId` |

### 2. Local Component State (`useState`)
- **Controlled Forms**: `LoginModal`, `SignupModal`, `CheckoutModal`, `ReviewModal` (with live character counter), and `AddProductModal` (with interactive emoji picker) manage form inputs, validation errors, and `submitting` states locally.
- **UI Toggle State**: `Navbar` manages responsive mobile collapse state (`isNavOpen`), and `StateOverviewBar` renders a toggleable real-time inspector of all active React state slices.
- **Offline State Fallback**: If the React frontend is started without the NestJS/PostgreSQL backend running, the providers automatically fall back to interactive local React state so every component and reducer flow remains testable.

---

## Quick Start

### 1. Configure Backend Environment
Copy `backend/.env.example` to `backend/.env` and set your Neon PostgreSQL connection string:

```env
PORT=3000
DATABASE_URL=postgresql://<user>:<password>@<neon-host>/neondb?sslmode=require&channel_binding=require
JWT_SECRET=shopnest-lab11-neon-jwt-secret
```

### 2. Install Dependencies
From `lab11/`:

```bash
npm run install:all
```

### 3. Run in Development Mode (Vite HMR + NestJS API)
Start the NestJS + PostgreSQL backend (`http://localhost:3000/api`) and the Vite React dev server (`http://localhost:5173`):

```bash
# Terminal 1 — NestJS + Neon PostgreSQL API
npm run dev:backend

# Terminal 2 — React + Vite Dev Server (proxies /api to localhost:3000)
npm run dev:frontend
```

### 4. Production Full-Stack Build (Single Port `:3000`)
Build the React app directly into `backend/public/` and serve both UI and API from NestJS:

```bash
npm run build
npm start
```
- **React Storefront**: http://localhost:3000/
- **NestJS API**: http://localhost:3000/api
- **PostgreSQL Health**: http://localhost:3000/api/health
