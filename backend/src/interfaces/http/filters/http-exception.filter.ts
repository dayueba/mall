import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorPayload {
  code: string;
  message: string;
  details?: unknown;
  path: string;
  timestamp: string;
}

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = '服务器内部错误';
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const responseBody = exception.getResponse();

      if (typeof responseBody === 'string') {
        message = responseBody;
      } else if (typeof responseBody === 'object' && responseBody !== null) {
        const { message: msg, error, code: responseCode, ...rest } = responseBody as Record<string, unknown>;
        message = Array.isArray(msg) ? msg.join(', ') : (msg as string) ?? message;
        code = (responseCode as string) ?? (error as string) ?? code;
        details = Object.keys(rest).length > 0 ? rest : undefined;
      }
    }

    const payload: ErrorPayload = {
      code,
      message,
      details,
      path: request.url,
      timestamp: new Date().toISOString()
    };

    response.status(status).json(payload);
  }
}

