# ShopNest — Lab 10 (NestJS + Neon Serverless PostgreSQL + Complete Request Flow)

Lab 10 upgrades **Lab 9 (ShopNest NestJS Request Flow)** by replacing all in-memory storage with a live **Neon Serverless PostgreSQL** relational database using **TypeORM** (`@nestjs/typeorm`, `typeorm`, `pg`) and `@nestjs/config`, and connects the Bootstrap storefront directly to `/api/*`.

## Quick Start

1. Configure `.env` (copy from `.env.example` and add your Neon PostgreSQL connection string):

```env
PORT=3000
DATABASE_URL=postgresql://<user>:<password>@<neon-host>/neondb?sslmode=require&channel_binding=require
JWT_SECRET=shopnest-lab10-neon-jwt-secret
```

2. Install dependencies and start the server:

```bash
npm install
npm run start:dev
```

- **Storefront UI**: http://localhost:3000/
- **API Base URL**: http://localhost:3000/api
- **DB Health Check**: http://localhost:3000/api/health

## PostgreSQL Database Schema (TypeORM Entities)

Tables are automatically synchronized and seeded with default ShopNest products and reviews on first startup:

| Table | Entity | Description |
| --- | --- | --- |
| `users` | `src/auth/user.entity.ts` | Registered users (`id` UUID, `name`, unique `email`, bcrypt `password_hash`, `created_at`) |
| `products` | `src/products/product.entity.ts` | Store catalog (`id`, `name`, `price`, `icon`, `description`, `created_at`) — auto-seeded with 6 products |
| `cart_items` | `src/cart/cart-item.entity.ts` | Persistent per-user shopping cart (`user_id` FK -> `users`, `product_id` FK -> `products`, `quantity`) |
| `orders` | `src/orders/order.entity.ts` | Confirmed checkout orders (`id` `SN-xxxxxxxx`, `user_id` FK -> `users`, `items` JSONB snapshot, `shipping` JSONB, `total`, `payment_method`, `status`, `created_at`) |
| `reviews` | `src/reviews/review.entity.ts` | Customer reviews (`id` UUID, `author`, `rating`, `comment`, `user_id`, `created_at`) — auto-seeded with 3 reviews |

## API Endpoints

- `GET /api/health` — Verifies live Neon PostgreSQL connection and table counts
- `POST /api/auth/signup` — Creates user in PostgreSQL & returns `{ token, user }`
- `POST /api/auth/login` — Authenticates against PostgreSQL & returns `{ token, user }`
- `GET /api/auth/me` — Returns current authenticated user (`Bearer <token>`)
- `POST /api/auth/logout` — Logs out current session (`Bearer <token>`)
- `GET /api/products?search=` — Lists/searches products in PostgreSQL (`ILIKE`)
- `GET /api/products/:id` — Gets single product by ID
- `POST /api/products` — Creates a new product in PostgreSQL (`Bearer <token>`)
- `GET /api/cart` — Fetches authenticated user's PostgreSQL cart + totals
- `POST /api/cart/items` — Adds/increments item in PostgreSQL cart
- `PATCH /api/cart/items/:productId` — Updates item quantity (`1..99`)
- `DELETE /api/cart/items/:productId` — Removes item from cart
- `DELETE /api/cart` — Clears user's cart
- `POST /api/orders` — Converts PostgreSQL cart into a persisted order & clears cart
- `GET /api/orders` — Lists authenticated user's order history
- `GET /api/orders/:id` — Fetches single order by ID
- `GET /api/reviews` — Lists all customer reviews from PostgreSQL
- `POST /api/reviews` — Posts a new customer review to PostgreSQL (`Bearer <token>`)

## Complete NestJS Request Lifecycle

Every request continues to pass through the full 7-stage NestJS pipeline from Lab 9:
1. **Middleware** (`RequestLoggerMiddleware`) — assigns `X-Request-Id` and logs incoming traffic
2. **Guard** (`JwtAuthGuard`) — verifies `Bearer` JWT on protected routes
3. **Interceptor (Pre)** (`LoggingInterceptor`) — logs controller handler entry
4. **Pipes** (`TrimStringsPipe`, `PositiveIntPipe`, `ValidationPipe`) — sanitizes and validates payloads/params
5. **Controller & Service** — executes business logic against **Neon PostgreSQL** via TypeORM repositories
6. **Interceptor (Post)** (`LoggingInterceptor` + `TransformResponseInterceptor`) — wraps response in `{ success, statusCode, requestId, timestamp, durationMs, path, data }`
7. **Exception Filter** (`AllExceptionsFilter`) — standardizes any error response
