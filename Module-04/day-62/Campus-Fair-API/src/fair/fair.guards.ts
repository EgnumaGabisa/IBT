import { CanActivate, ExecutionContext, ForbiddenException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { FairAction, FairEventPolicy, FairRole, FairUser, POLICY_KEY, ROLES_KEY } from "./fair.policy";
import { FairService } from "./fair.service";
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<FairRole[]>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!required?.length) return true;
    const user: FairUser | undefined = ctx.switchToHttp().getRequest().user;
    if (!user || !required.some((r) => user.roles?.includes(r))) throw new ForbiddenException("Insufficient role");
    return true;
  }
}
@Injectable()
export class FairPolicyGuard implements CanActivate {
  private readonly logger = new Logger(FairPolicyGuard.name);
  constructor(private readonly reflector: Reflector, private readonly policy: FairEventPolicy, private readonly fairService: FairService) {}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const action = this.reflector.getAllAndOverride<FairAction>(POLICY_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!action) return true;
    const req = ctx.switchToHttp().getRequest();
    const user: FairUser = req.user;
    if (action === "create") { if (!this.policy.can(user, "create")) throw new ForbiddenException("Insufficient role"); return true; }
    const eventId = req.params?.eventId ?? req.params?.id;
    const event = await this.fairService.findEventById(eventId);
    req.fairEvent = event;
    if (!this.policy.can(user, action, event)) {
      if (action === "read" || event.organizerId !== user.id) { this.logger.warn(`404 masked: user ${user.id} -> ${action} ${eventId}`); throw new NotFoundException(`Event ${eventId} not found`); }
      this.logger.warn(`403 denied: user ${user.id} -> ${action} ${eventId}`);
      throw new ForbiddenException(`Cannot ${action} event in ${event.status} state`);
    }
    return true;
  }
}
