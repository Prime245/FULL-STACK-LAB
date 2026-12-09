import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { RequestWithContext } from '../middleware/request-logger.middleware';

export interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  requestId: string | null;
  timestamp: string;
  durationMs: number;
  path: string;
  data: T;
}

/**
 * Post-handler response envelope interceptor.
 * Wraps every successful controller return value in a consistent metadata structure.
 */
@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T>> {
    const req = context.switchToHttp().getRequest<RequestWithContext>();
    const res = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map((data) => ({
        success: true,
        statusCode: res.statusCode,
        requestId: req.requestId ?? null,
        timestamp: new Date().toISOString(),
        durationMs: Date.now() - (req.startTime ?? Date.now()),
        path: req.originalUrl,
        data,
      })),
    );
  }
}
