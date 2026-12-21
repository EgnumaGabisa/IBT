import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { RegisterDto, LoginDto } from './dto/auth.dto.js';
import { UserRecord, usersStore, usersByEmail } from './auth.types.js';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService, private config: ConfigService) {}

  private sanitizeUser(user: UserRecord) {
    const { passwordHash, refreshTokenHash, ...safe } = user;
    return safe;
  }

  private async issueTokens(user: UserRecord) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessSecret = this.config.get<string>('JWT_ACCESS_SECRET') || 'dev_access_secret';
    const refreshSecret = this.config.get<string>('JWT_REFRESH_SECRET') || 'dev_refresh_secret';
    const accessToken = await this.jwtService.signAsync(payload, { secret: accessSecret, expiresIn: '15m' });
    const refreshToken = await this.jwtService.signAsync(payload, { secret: refreshSecret, expiresIn: '7d' });
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    usersStore.set(user.id, user);
    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto) {
    const emailKey = dto.email.toLowerCase();
    if (usersByEmail.has(emailKey)) throw new ConflictException('Email already registered');
    const user: UserRecord = { id: uuidv4(), name: dto.name, email: emailKey, passwordHash: await bcrypt.hash(dto.password, 10), role: dto.role || 'sender', refreshTokenHash: null, createdAt: new Date().toISOString() };
    usersStore.set(user.id, user);
    usersByEmail.set(emailKey, user.id);
    const tokens = await this.issueTokens(user);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async login(dto: LoginDto) {
    const userId = usersByEmail.get(dto.email.toLowerCase());
    const user = userId !== undefined ? usersStore.get(userId) : undefined;
    const valid = user !== undefined && (await bcrypt.compare(dto.password, user.passwordHash));
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    const tokens = await this.issueTokens(user);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    const refreshSecret = this.config.get<string>('JWT_REFRESH_SECRET') || 'dev_refresh_secret';
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(refreshToken, { secret: refreshSecret });
      const user = usersStore.get(payload.sub);
      const valid = user !== undefined && user.refreshTokenHash !== null && (await bcrypt.compare(refreshToken, user.refreshTokenHash));
      if (!valid) throw new UnauthorizedException('Invalid or rotated refresh token');
      const tokens = await this.issueTokens(user);
      return { user: this.sanitizeUser(user), ...tokens };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    const user = usersStore.get(userId);
    if (user !== undefined) { user.refreshTokenHash = null; usersStore.set(user.id, user); }
    return { message: 'Logged out successfully' };
  }

  getMe(userId: string) {
    const user = usersStore.get(userId);
    if (user === undefined) throw new UnauthorizedException('User not found');
    return this.sanitizeUser(user);
  }
}
