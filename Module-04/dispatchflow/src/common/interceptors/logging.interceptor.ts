import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Execution');
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const userId = req.user?.id || 'anonymous';
    const start = Date.now();
    return next.handle().pipe(tap(() => { const ms = Date.now() - start; this.logger.debug(`User=${userId} ${req.method} ${req.url} completed in ${ms}ms`); }));
  }
}
