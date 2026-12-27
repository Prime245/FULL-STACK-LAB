import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { CartModule } from './cart/cart.module';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import { HealthController } from './health.controller';
import { OrdersModule } from './orders/orders.module';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';

@Module({
  imports: [
    // Loads .env variables (DATABASE_URL, JWT_SECRET, PORT) globally
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Connects to Neon PostgreSQL via TypeORM
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        if (!databaseUrl) {
          throw new Error(
            'DATABASE_URL environment variable is missing. Set your Neon PostgreSQL connection string in .env',
          );
        }

        const useSsl =
          config.get<string>('DB_SSL') === 'true' ||
          databaseUrl.includes('sslmode=require') ||
          databaseUrl.includes('neon.tech');

        return {
          type: 'postgres',
          url: databaseUrl,
          ssl: useSsl ? { rejectUnauthorized: false } : false,
          autoLoadEntities: true,
          synchronize: true,
        };
      },
    }),

    // Serves the compiled React SPA (built from ../frontend into ./public) at http://localhost:3000/
    // `exclude` keeps /api/* routes going to the NestJS controllers.
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      exclude: ['/api/(.*)'],
    }),

    AuthModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    ReviewsModule,
  ],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // Step 1 of NestJS request lifecycle: attach requestId and log every incoming request.
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
