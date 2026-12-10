import { Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";

export interface AuthUserPayload { userId: string; email: string; role: "user" | "staff"; }
export interface AppRequest extends Request { requestId?: string; user?: AuthUserPayload; }

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: AppRequest, res: Response, next: NextFunction) {
    const id = req.header("x-request-id")?.trim() || randomUUID();
    req.requestId = id;
    res.setHeader("X-Request-ID", id);
    console.log(`[${id}] ${req.method} ${req.originalUrl || req.url}`);
    next();
  }
}
