import { UserRole } from '../common/decorators/roles.decorator.js';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  refreshTokenHash: string | null;
  createdAt: string;
}

export const usersStore = new Map<string, UserRecord>();
export const usersByEmail = new Map<string, string>();
