# ShopNest (NestJS E-Commerce Backend + Complete Request Flow)

    npm install
    npm run start:dev

- Store page:  http://localhost:3000/        (public/index.html, unchanged)
- API:         http://localhost:3000/api/...

Optional: `JWT_SECRET=your-secret npm run start:dev`
Data is in memory (demo) and resets on restart.
Protected routes need: `Authorization: Bearer <token>`

## Complete NestJS Request Lifecycle

Every request through the ShopNest API follows the full NestJS execution pipeline:

```text
Incoming HTTP Request
  │
  ▼
1. Middleware      (src/common/middleware/request-logger.middleware.ts)
  │                Assigns X-Request-Id, records startTime, logs method + URL
  ▼
2. Guard           (src/auth/jwt-auth.guard.ts)
  │                Verifies Bearer JWT on protected routes & attaches req.user
  ▼
3. Interceptor Pre (src/common/interceptors/logging.interceptor.ts)
  │                Logs entry into Controller.handler()
  ▼
4. Pipes           (src/common/pipes/trim-strings.pipe.ts, positive-int.pipe.ts, ValidationPipe)
  │                Trims string inputs, validates route IDs (>= 1), validates/transforms DTOs
  ▼
5. Controller      (@CurrentUser() decorator + route handler) -> Service (business logic)
  │
  ▼
6. Interceptor Post (LoggingInterceptor + TransformResponseInterceptor)
  │                Logs durationMs and wraps response in { success, statusCode, requestId, timestamp, durationMs, path, data }
  ▼
7. Exception Filter (src/common/filters/http-exception.filter.ts - AllExceptionsFilter)
                   Catches errors from any stage above and returns { success: false, statusCode, requestId, timestamp, path, error, message }
```

Note: the original `index.html` still uses its own in-browser data. It is served by Nest but does not call `/api` yet.
