import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

export interface RequestWithContext extends Request {
  requestId?: string;
  startTime?: number;
}

/**
 * Step 1 of the NestJS request lifecycle: Middleware.
 * Assigns a correlation requestId, records startTime, and logs incoming HTTP traffic.
 */
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('RequestFlow:Middleware');

  use(req: RequestWithContext, res: Response, next: NextFunction): void {
    const requestId = (req.headers['x-request-id'] as string) || randomUUID();
    req.requestId = requestId;
    req.startTime = Date.now();
    res.setHeader('X-Request-Id', requestId);

    this.logger.log(`[1. Middleware] --> ${req.method} ${req.originalUrl} (id=${requestId})`);
    next();
  }
}
