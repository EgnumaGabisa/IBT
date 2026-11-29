import { Injectable } from "@nestjs/common";
import { FairEvent, FairUser } from "./fair.policy";
export interface FairSession { id: string; eventId: string; title: string; speaker: string; }
@Injectable()
export class FairSessionPolicy {
  can(user: FairUser, action: "read" | "create" | "update" | "delete", event: FairEvent, session?: FairSession): boolean {
    if (!user || !user.roles?.length) return false;
    if (user.roles.includes("admin")) return true;
    const isOwnerOrganizer = user.roles.includes("organizer") && event.organizerId === user.id;
    if (action === "read") return event.status === "PUBLISHED" || isOwnerOrganizer;
    if (action === "create" || action === "update" || action === "delete") { if (!isOwnerOrganizer || event.status === "CANCELLED") return false; if (session && session.eventId !== event.id) return false; return true; }
    return false;
  }
}
