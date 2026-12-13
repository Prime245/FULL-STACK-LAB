import { Controller, Get } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  // GET /api/health -> verifies live Neon PostgreSQL connection & table counts
  @Get()
  async check() {
    const [meta] = await this.dataSource.query(
      'SELECT current_database() AS database, current_user AS "user", NOW() AS "serverTime"',
    );
    const [counts] = await this.dataSource.query(`
      SELECT
        (SELECT COUNT(*)::int FROM products) AS products,
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM cart_items) AS "cartItems",
        (SELECT COUNT(*)::int FROM orders) AS orders,
        (SELECT COUNT(*)::int FROM reviews) AS reviews
    `);

    return {
      status: 'connected',
      provider: 'Neon Serverless PostgreSQL',
      ...meta,
      tables: counts,
    };
  }
}
