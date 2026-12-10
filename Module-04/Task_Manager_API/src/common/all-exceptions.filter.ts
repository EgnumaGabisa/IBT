import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";
import { AppRequest } from "./request-id.middleware";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const req = host.switchToHttp().getRequest<AppRequest>();
    const statusCode = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = "Internal server error";
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      if (typeof body === "string") message = body;
      else if (typeof body === "object" && body && "message" in body) message = (body as { message: string | string[] }).message;
    }
    res.status(statusCode).json({ statusCode, message, requestId: req.requestId ?? null, timestamp: new Date().toISOString() });
  }
}
