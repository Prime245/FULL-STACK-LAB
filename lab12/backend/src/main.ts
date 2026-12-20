import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor';
import { TrimStringsPipe } from './common/pipes/trim-strings.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // All REST routes start with /api -> e.g. GET /api/products
  app.setGlobalPrefix('api');

  // Lab 12 Frontend-Backend Connectivity:
  // Configure CORS for cross-origin React dev servers (Vite :5173) and expose
  // X-Request-Id so the frontend API client can correlate requests end-to-end.
  const configuredOrigins = process.env.FRONTEND_ORIGIN
    ? process.env.FRONTEND_ORIGIN.split(',')
        .map((o) => o.trim())
        .filter(Boolean)
    : true;

  app.enableCors({
    origin: configuredOrigins,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-Id',
      'X-Client-App',
    ],
    exposedHeaders: ['X-Request-Id'],
    credentials: true,
  });

  // Complete NestJS Request Lifecycle Pipeline:
  // 1. Middleware (RequestLoggerMiddleware in AppModule)
  // 2. Guards     (@UseGuards(JwtAuthGuard) on protected routes)
  // 3. Interceptors (Pre-controller) + 6. Interceptors (Post-controller)
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformResponseInterceptor(),
  );

  // 4. Pipes: sanitize string inputs first, then validate/transform DTOs
  app.useGlobalPipes(
    new TrimStringsPipe(),
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 7. Exception Filter: catches any error thrown in Guards, Pipes, Controllers, or Services
  app.useGlobalFilters(new AllExceptionsFilter());

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`ShopNest Lab 12 API running on http://localhost:${port}/api`);
}
bootstrap();
