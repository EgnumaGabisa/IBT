import { Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "crypto";
import { FairEvent, FairUser } from "./fair.policy";
@Injectable()
export class FairService {
  private readonly events: FairEvent[] = [
    { id: "evt-1", title: "Tech & Innovation Fair", organizerId: "org-1", status: "PUBLISHED" },
    { id: "evt-2", title: "Draft Robotics Showcase", organizerId: "org-1", status: "DRAFT" },
    { id: "evt-3", title: "Annual Career Expo", organizerId: "org-2", status: "PUBLISHED" }
  ];
  findVisibleEvents(user: FairUser): FairEvent[] {
    if (user.roles.includes("admin")) return this.events;
    if (user.roles.includes("organizer")) return this.events.filter((e) => e.status === "PUBLISHED" || e.organizerId === user.id);
    return this.events.filter((e) => e.status === "PUBLISHED");
  }
  async findEventById(id: string): Promise<FairEvent> {
    const event = this.events.find((e) => e.id === id);
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }
  createEvent(user: FairUser, input: { title: string; status?: "DRAFT" | "PUBLISHED" }): FairEvent {
    const created: FairEvent = { id: `evt-${randomUUID().slice(0, 6)}`, title: input.title, organizerId: user.id, status: input.status ?? "DRAFT" };
    this.events.push(created);
    return created;
  }
  updateEvent(id: string, patch: Partial<{ title: string; status: FairEvent["status"] }>): FairEvent {
    const event = this.events.find((e) => e.id === id);
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    Object.assign(event, patch);
    return event;
  }
  deleteEvent(id: string): { deleted: boolean; id: string } {
    const idx = this.events.findIndex((e) => e.id === id);
    if (idx === -1) throw new NotFoundException(`Event ${id} not found`);
    this.events.splice(idx, 1);
    return { deleted: true, id };
  }
}
