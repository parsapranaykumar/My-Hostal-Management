import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : undefined;
    const responseObject =
      typeof exceptionResponse === 'object' && exceptionResponse !== null
        ? (exceptionResponse as Record<string, unknown>)
        : undefined;
    const rawMessage = typeof exceptionResponse === 'string' ? exceptionResponse : responseObject?.message;
    const details = Array.isArray(rawMessage)
      ? rawMessage
      : Array.isArray(responseObject?.details)
        ? responseObject.details
        : [];
    const message =
      typeof rawMessage === 'string'
        ? rawMessage
        : status === HttpStatus.BAD_REQUEST
          ? 'Invalid request'
          : status === HttpStatus.INTERNAL_SERVER_ERROR
            ? 'Unexpected server error'
            : 'Request failed';

    response.status(status).json({
      success: false,
      message,
      error: {
        code: typeof responseObject?.code === 'string' ? responseObject.code : statusCode(status),
        details,
      },
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}

function statusCode(status: number): string {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return 'VALIDATION_ERROR';
    case HttpStatus.UNAUTHORIZED:
      return 'UNAUTHORIZED';
    case HttpStatus.FORBIDDEN:
      return 'FORBIDDEN';
    case HttpStatus.NOT_FOUND:
      return 'NOT_FOUND';
    case HttpStatus.CONFLICT:
      return 'CONFLICT';
    case HttpStatus.TOO_MANY_REQUESTS:
      return 'TOO_MANY_REQUESTS';
    default:
      return status >= 500 ? 'INTERNAL_SERVER_ERROR' : `HTTP_${status}`;
  }
}
