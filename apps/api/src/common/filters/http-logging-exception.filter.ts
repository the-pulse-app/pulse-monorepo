import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { BaseExceptionFilter, HttpAdapterHost } from '@nestjs/core';
import { Logger } from 'nestjs-pino';

@Catch()
export class HttpLoggingExceptionFilter extends BaseExceptionFilter {
  constructor(
    adapterHost: HttpAdapterHost,
    private readonly logger: Logger,
  ) {
    super(adapterHost.httpAdapter);
  }

  override catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<
      | {
          id?: string;
          method?: string;
          url?: string;
          params?: Record<string, unknown>;
          query?: Record<string, unknown>;
        }
      | undefined
    >();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = this.extractMessage(exception);
    const payload = {
      requestId: request?.id,
      method: request?.method,
      path: request?.url,
      params: request?.params,
      query: request?.query,
      statusCode: status,
      errorMessage: message,
    };

    if (status >= 500 || !(exception instanceof HttpException)) {
      const error = exception instanceof Error ? exception : undefined;
      this.logger.error(
        {
          ...payload,
          stack: error?.stack,
          name: error?.name,
        },
        'Backend exception',
      );
    } else {
      this.logger.warn(payload, 'Backend exception');
    }

    super.catch(exception, host);
  }

  private extractMessage(exception: unknown): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();

      if (typeof response === 'string') {
        return response;
      }

      if (
        response &&
        typeof response === 'object' &&
        'message' in response &&
        response.message
      ) {
        const message = response.message;
        return Array.isArray(message) ? message.join(', ') : String(message);
      }

      return exception.message;
    }

    if (exception instanceof Error) {
      return exception.message;
    }

    return 'Error interno del servidor';
  }
}
