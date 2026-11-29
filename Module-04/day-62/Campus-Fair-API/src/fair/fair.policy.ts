import { createParamDecorator, ExecutionContext, Injectable, SetMetadata } from "@nestjs/common";
export const ROLES_KEY = "fair_roles";
export const POLICY_KEY = "fair_policy";
export type FairRole = "admin" | "organizer" | "student";
export type FairAction = "read" | "create" | "update" | "delete";
export interface FairUser { id: string; email: string; roles: FairRole[]; }
export interface FairEvent { id: string; title: string; organizerId: string; status: "DRAFT" | "PUBLISHED" | "CANCELLED"; }
export const Roles = (...roles: FairRole[]) => SetMetadata(ROLES_KEY, roles);
export const CheckFairPolicy = (action: FairAction) => SetMetadata(POLICY_KEY, action);
export const CurrentEvent = createParamDecorator((_: unknown, ctx: ExecutionContext): FairEvent => ctx.switchToHttp().getRequest().fairEvent);
@Injectable()
export class FairEventPolicy {
  can(user: FairUser, action: FairAction, event?: FairEvent): boolean {
    if (user.roles.includes("admin")) return true;
    switch (action) {
      case "read": return !event || event.status === "PUBLISHED" || (user.roles.includes("organizer") && event.organizerId === user.id);
      case "create": return user.roles.includes("organizer");
      case "update": return Boolean(event) && user.roles.includes("organizer") && event!.organizerId === user.id && event!.status !== "CANCELLED";
      case "delete": return Boolean(event) && user.roles.includes("organizer") && event!.organizerId === user.id && event!.status === "DRAFT";
      default: { const unreachable: never = action; return unreachable; }
    }
  }
}
