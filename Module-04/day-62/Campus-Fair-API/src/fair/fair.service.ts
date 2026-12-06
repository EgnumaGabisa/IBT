import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "crypto";
import * as fs from "fs";
import { FairEvent, FairUser } from "./fair.policy";

@Injectable()
export class FairService {
  private readonly events: FairEvent[] = [
    { id: "evt-1", title: "Tech & Innovation Fair", organizerId: "org-1", status: "PUBLISHED" },
    { id: "evt-2", title: "Draft Robotics Showcase", organizerId: "org-1", status: "DRAFT" },
    { id: "evt-3", title: "Annual Career Expo", organizerId: "org-2", status: "PUBLISHED" }
  ];

  private canManageEvent(user: FairUser, event: FairEvent): boolean {
    if (user.roles.includes("admin")) return true;
    if (user.roles.includes("organizer")) return event.organizerId === user.id;
    return false;
  }

  findVisibleEvents(user: FairUser): FairEvent[] {
    if (user.roles.includes("admin")) return this.events;
    if (user.roles.includes("organizer")) {
      return this.events.filter((e) => e.status === "PUBLISHED" || e.organizerId === user.id);
    }
    return this.events.filter((e) => e.status === "PUBLISHED");
  }

  async findEventById(id: string): Promise<FairEvent> {
    const event = this.events.find((e) => e.id === id);
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }

  createEvent(user: FairUser, input: { title: string; status?: "DRAFT" | "PUBLISHED" }): FairEvent {
    const created: FairEvent = {
      id: `evt-${randomUUID().slice(0, 6)}`,
      title: input.title,
      organizerId: user.id,
      status: input.status ?? "DRAFT"
    };
    this.events.push(created);
    return created;
  }

  updateEvent(
    user: FairUser,
    id: string,
    patch: Partial<{ title: string; status: FairEvent["status"] }>
  ): FairEvent {
    const event = this.events.find((e) => e.id === id);
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    if (!this.canManageEvent(user, event)) {
      throw new NotFoundException(`Event ${id} not found`);
    }

    if (patch.title !== undefined) event.title = patch.title;
    if (patch.status !== undefined) event.status = patch.status;
    return event;
  }

  deleteEvent(id: string): { deleted: boolean; id: string } {
    const idx = this.events.findIndex((e) => e.id === id);
    if (idx === -1) throw new NotFoundException(`Event ${id} not found`);

    const [removed] = this.events.splice(idx, 1);
    if (removed?.posterFile) {
      const oldPath = `./uploads/${removed.posterFile}`;
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    return { deleted: true, id };
  }

  uploadPoster(
    user: FairUser,
    id: string,
    file?: { filename: string; path: string }
  ): { eventId: string; posterFile: string } {
    const event = this.events.find((e) => e.id === id);
    if (!event) {
      if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
      throw new NotFoundException(`Event ${id} not found`);
    }

    if (!this.canManageEvent(user, event)) {
      if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
      throw new NotFoundException(`Event ${id} not found`);
    }

    if (!file) {
      throw new ForbiddenException("Poster file is required");
    }

    if (event.posterFile) {
      const oldPath = `./uploads/${event.posterFile}`;
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    event.posterFile = file.filename;
    return { eventId: event.id, posterFile: file.filename };
  }
}