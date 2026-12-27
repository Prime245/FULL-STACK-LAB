import { Controller, Get } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  // GET /api/health -> verifies live Neon PostgreSQL connection, DB latency & table counts
  @Get()
  async check() {
    const dbStart = Date.now();
    const [meta] = await this.dataSource.query(
      'SELECT current_database() AS database, current_user AS "user", NOW() AS "serverTime"',
    );
    const dbLatencyMs = Date.now() - dbStart;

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
      apiVersion: 'lab12-v1',
      dbLatencyMs,
      uptimeSeconds: Math.round(process.uptime()),
      ...meta,
      tables: counts,
    };
  }

  // GET /api/health/endpoints -> exposes the REST contract consumed by the React client
  @Get('endpoints')
  endpoints() {
    return [
      { method: 'GET', path: '/api/health', auth: false, module: 'Health', description: 'Live PostgreSQL health, latency, and table counts' },
      { method: 'GET', path: '/api/health/endpoints', auth: false, module: 'Health', description: 'Backend REST API contract catalog' },
      { method: 'POST', path: '/api/auth/signup', auth: false, module: 'Auth', description: 'Register new user in PostgreSQL and issue JWT' },
      { method: 'POST', path: '/api/auth/login', auth: false, module: 'Auth', description: 'Authenticate user and return JWT bearer token' },
      { method: 'GET', path: '/api/auth/me', auth: true, module: 'Auth', description: 'Verify active JWT and restore React user session' },
      { method: 'POST', path: '/api/auth/logout', auth: true, module: 'Auth', description: 'Acknowledge client token logout' },
      { method: 'GET', path: '/api/products', auth: false, module: 'Products', description: 'List products (supports ?search= ILIKE filter)' },
      { method: 'GET', path: '/api/products/:id', auth: false, module: 'Products', description: 'Fetch single product by numeric ID' },
      { method: 'POST', path: '/api/products', auth: true, module: 'Products', description: 'Create a new product in PostgreSQL' },
      { method: 'PATCH', path: '/api/products/:id', auth: true, module: 'Products', description: 'Update product fields in PostgreSQL' },
      { method: 'DELETE', path: '/api/products/:id', auth: true, module: 'Products', description: 'Delete product from PostgreSQL (cascades cart items)' },
      { method: 'GET', path: '/api/cart', auth: true, module: 'Cart', description: 'Fetch logged-in user cart items and computed total' },
      { method: 'POST', path: '/api/cart/items', auth: true, module: 'Cart', description: 'Add or increment item in PostgreSQL cart' },
      { method: 'PATCH', path: '/api/cart/items/:productId', auth: true, module: 'Cart', description: 'Update item quantity in PostgreSQL cart' },
      { method: 'DELETE', path: '/api/cart/items/:productId', auth: true, module: 'Cart', description: 'Remove single item from PostgreSQL cart' },
      { method: 'DELETE', path: '/api/cart', auth: true, module: 'Cart', description: 'Clear entire user cart' },
      { method: 'POST', path: '/api/orders', auth: true, module: 'Orders', description: 'Convert cart into a confirmed PostgreSQL order' },
      { method: 'GET', path: '/api/orders', auth: true, module: 'Orders', description: 'Fetch order history for authenticated user' },
      { method: 'GET', path: '/api/orders/:id', auth: true, module: 'Orders', description: 'Fetch single order details by order ID' },
      { method: 'PATCH', path: '/api/orders/:id/cancel', auth: true, module: 'Orders', description: 'Cancel a confirmed order in PostgreSQL' },
      { method: 'GET', path: '/api/reviews', auth: false, module: 'Reviews', description: 'List customer reviews ordered newest-first' },
      { method: 'POST', path: '/api/reviews', auth: true, module: 'Reviews', description: 'Create a customer review linked to JWT user' },
      { method: 'DELETE', path: '/api/reviews/:id', auth: true, module: 'Reviews', description: 'Delete a review authored by the logged-in user' },
    ];
  }
}
