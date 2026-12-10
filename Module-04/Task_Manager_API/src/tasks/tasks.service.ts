import { Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "crypto";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

export interface TaskRecord { id: string; title: string; description?: string; ownerId: string; createdAt: string; updatedAt: string; }

@Injectable()
export class TasksService {
  private readonly tasks: TaskRecord[] = [];
  createForUser(ownerId: string, dto: CreateTaskDto): TaskRecord {
    const now = new Date().toISOString();
    const r: TaskRecord = { id: randomUUID(), title: dto.title.trim(), description: dto.description?.trim(), ownerId, createdAt: now, updatedAt: now };
    this.tasks.push(r);
    return { ...r };
  }
  findMine(ownerId: string) { return this.tasks.filter((t) => t.ownerId === ownerId).map((t) => ({ ...t })); }
  findAll() { return this.tasks.map((t) => ({ ...t })); }
  findOneForOwner(id: string, ownerId: string) {
    const f = this.tasks.find((t) => t.id === id && t.ownerId === ownerId);
    if (!f) throw new NotFoundException("Task not found");
    return { ...f };
  }
  updateForOwner(id: string, ownerId: string, dto: UpdateTaskDto) {
    const i = this.tasks.findIndex((t) => t.id === id && t.ownerId === ownerId);
    if (i === -1) throw new NotFoundException("Task not found");
    const cur = this.tasks[i];
    const upd: TaskRecord = { ...cur, title: dto.title !== undefined ? dto.title.trim() : cur.title, description: dto.description !== undefined ? dto.description.trim() : cur.description, updatedAt: new Date().toISOString() };
    this.tasks[i] = upd;
    return { ...upd };
  }
  removeForOwner(id: string, ownerId: string) {
    const i = this.tasks.findIndex((t) => t.id === id && t.ownerId === ownerId);
    if (i === -1) throw new NotFoundException("Task not found");
    this.tasks.splice(i, 1);
    return { deleted: true, id };
  }
}
