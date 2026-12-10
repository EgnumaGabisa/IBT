import { SetMetadata } from "@nestjs/common";
export const ROLES_KEY = "roles";
export const Roles = (...roles: Array<"user" | "staff">) => SetMetadata(ROLES_KEY, roles);
