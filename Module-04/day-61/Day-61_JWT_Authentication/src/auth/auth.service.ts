import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { randomUUID } from "crypto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: string;
  passwordHash: string;
  refreshTokenHash: string | null;
}

@Injectable()
export class AuthService {
  private users = new Map<string, UserRecord>();

  constructor(private readonly jwtService: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    if (this.users.has(email)) {
      throw new ConflictException("Email is already registered");
    }
    const passwordHash = await argon2.hash(dto.password);
    const user: UserRecord = {
      id: randomUUID(),
      email,
      name: dto.name.trim(),
      role: "STUDENT",
      passwordHash,
      refreshTokenHash: null,
    };
    this.users.set(email, user);
    const tokens = await this.issueTokens(user);
    return { user: this.sanitize(user), ...tokens };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const user = this.users.get(email);
    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    const tokens = await this.issueTokens(user);
    return { user: this.sanitize(user), ...tokens };
  }

  async refreshTokens(refreshToken: string) {
    let payload: { sub: string; email: string; role: string };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || "replace-with-a-strong-random-refresh-secret-key",
      });
    } catch {
      throw new ForbiddenException("Invalid or expired refresh token");
    }
    const user = this.users.get(payload.email);
    if (!user || !user.refreshTokenHash) {
      throw new ForbiddenException("Access denied");
    }
    const valid = await argon2.verify(user.refreshTokenHash, refreshToken);
    if (!valid) {
      user.refreshTokenHash = null;
      throw new ForbiddenException("Refresh token reuse detected");
    }
    return this.issueTokens(user);
  }

  async logout(email: string) {
    const user = this.users.get(email);
    if (user) user.refreshTokenHash = null;
    return { message: "Logged out successfully" };
  }

  async getProfile(email: string) {
    const user = this.users.get(email);
    if (!user) throw new UnauthorizedException("User not found");
    return this.sanitize(user);
  }

  private async issueTokens(user: UserRecord) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET || "replace-with-a-strong-random-access-secret-key",
        expiresIn: "15m",
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET || "replace-with-a-strong-random-refresh-secret-key",
        expiresIn: "7d",
      }),
    ]);
    user.refreshTokenHash = await argon2.hash(refreshToken);
    return { accessToken, refreshToken };
  }

  private sanitize(user: UserRecord) {
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}
