import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor';
import { TrimStringsPipe } from './common/pipes/trim-strings.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // All routes start with /api  ->  e.g. GET /api/products
  app.setGlobalPrefix('api');

  // Lets the ShopNest HTML page (any origin in dev) call this API.
  // In production, replace `true` with your real frontend URL.
  app.enableCors({ origin: true });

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
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  // 7. Exception Filter: catches any error thrown in Guards, Pipes, Controllers, or Services
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(process.env.PORT ?? 3000);
  console.log('ShopNest API running on http://localhost:3000/api');
}
bootstrap();
