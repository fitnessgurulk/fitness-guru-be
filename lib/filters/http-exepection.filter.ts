import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    console.error(exception);
    console.error(JSON.stringify(exception));
    this.logger.error(exception);
    this.logger.error(JSON.stringify(exception));

    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const responseData = exception.getResponse();

    const statusCode = exception.getStatus();
    const name = exception.constructor.name;
    const message = exception.message;

    const responseObject: any = {
      success: false,
      statusCode,
      name,
      message,
      error: null,
      data: null,
    };

    if (responseData instanceof Object) {
      Object.assign(responseObject, responseData);
    }

    if (exception.stack) {
      responseObject.error = exception.stack;
    }

    this.logger.error(JSON.stringify(responseObject));

    if (!response.headersSent) {
      response.status(statusCode).json(responseObject);
    }
  }
}
