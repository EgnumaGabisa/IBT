import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable, tap } from "rxjs";
import { AppRequest } from "./request-id.middleware";

@Injectable()
export class RequestTimeInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<AppRequest>();
    const start = Date.now();
    const id = req.requestId ?? "no-request-id";
    return next.handle().pipe(tap(() => console.log(`[${id}] ${req.method} ${req.url} (${Date.now() - start}ms)`)));
  }
}
