import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { RequestWithContext } from '../middleware/request-logger.middleware';

/**
 * Steps 3 & 6 of the NestJS request lifecycle: Pre- and Post-Controller Interceptor.
 * Logs entry into the matched Controller.handler() and total execution duration on exit.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('RequestFlow:Interceptor');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<RequestWithContext>();
    const res = context.switchToHttp().getResponse();
    const handler = `${context.getClass().name}.${context.getHandler().name}()`;
    const startedAt = req.startTime ?? Date.now();

    this.logger.log(`[3. Interceptor Pre]  -> ${handler} (id=${req.requestId ?? 'n/a'})`);

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - startedAt;
        this.logger.log(
          `[6. Interceptor Post] <- ${handler} status=${res.statusCode} (${durationMs}ms, id=${req.requestId ?? 'n/a'})`,
        );
      }),
    );
  }
}
