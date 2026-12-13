import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { RequestWithContext } from '../middleware/request-logger.middleware';

/**
 * Final error boundary in the NestJS request lifecycle: Global Exception Filter.
 * Catches exceptions thrown by Guards, Pipes, Controllers, Services, or Interceptors
 * and returns a standardized JSON error payload.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('RequestFlow:ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<RequestWithContext>();

    const isHttp = exception instanceof HttpException;
    const statusCode = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (isHttp) {
      const responseBody = exception.getResponse();
      if (typeof responseBody === 'string') {
        message = responseBody;
        error = exception.name;
      } else if (typeof responseBody === 'object' && responseBody !== null) {
        const body = responseBody as Record<string, unknown>;
        message = (body.message as string | string[]) ?? exception.message;
        error = (body.error as string) ?? exception.name;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;
    }

    this.logger.warn(
      `[Exception Filter] ${req.method} ${req.originalUrl} -> ${statusCode} (${error}) id=${req.requestId ?? 'n/a'}`,
    );

    res.status(statusCode).json({
      success: false,
      statusCode,
      requestId: req.requestId ?? null,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      error,
      message,
    });
  }
}
