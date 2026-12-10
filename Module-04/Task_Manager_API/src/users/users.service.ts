import { Injectable, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

export type UserRole = "user" | "staff";
export interface UserRecord { id: string; name: string; email: string; passwordHash: string; role: UserRole; }
export interface SafeUser { id: string; name: string; email: string; role: UserRole; }

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly users: UserRecord[] = [];
  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const email = this.configService.get<string>("STAFF_EMAIL");
    const pass = this.configService.get<string>("STAFF_PASSWORD");
    if (email && pass && !this.findByEmail(email)) {
      this.users.push({ id: randomUUID(), name: "Seeded Staff", email: email.trim().toLowerCase(), passwordHash: await bcrypt.hash(pass, 12), role: "staff" });
    }
  }

  async create(data: { name: string; email: string; password: string }): Promise<SafeUser> {
    const record: UserRecord = { id: randomUUID(), name: data.name.trim(), email: data.email.trim().toLowerCase(), passwordHash: await bcrypt.hash(data.password, 12), role: "user" };
    this.users.push(record);
    return { id: record.id, name: record.name, email: record.email, role: record.role };
  }

  findByEmail(email: string): UserRecord | undefined {
    const u = this.users.find((x) => x.email === email.trim().toLowerCase());
    return u ? { ...u } : undefined;
  }

  findById(id: string): SafeUser | undefined {
    const u = this.users.find((x) => x.id === id);
    return u ? { id: u.id, name: u.name, email: u.email, role: u.role } : undefined;
  }
}
