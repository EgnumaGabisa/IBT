import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomUUID } from 'crypto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { RegisterDto } from './dto/register.dto';

export interface AuthUserRecord {
  id: string;
  email: string;
  name: string;
  roles: string[];
  passwordHash: string;
  refreshTokenHash: string | null;
}

export interface SafeUserResponse {
  id: string;
  email: string;
  name: string;
  roles: string[];
}

export interface TokenPairResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSessionResponse extends TokenPairResponse {
  user: SafeUserResponse;
}

@Injectable()
export class AuthService {
  private readonly usersByEmail = new Map<string, AuthUserRecord>();
  private readonly usersById = new Map<string, AuthUserRecord>();

  private readonly accessSecret =
    process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-env';
  private readonly refreshSecret =
    process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-env';

  constructor(private readonly jwtService: JwtService) {}

  async register(dto: RegisterDto): Promise<AuthSessionResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();

    if (this.usersByEmail.has(normalizedEmail)) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await argon2.hash(dto.password);
    const name = dto.name?.trim() || normalizedEmail.split('@')[0];

    const user: AuthUserRecord = {
      id: randomUUID(),
      email: normalizedEmail,
      name,
      roles: ['STUDENT'],
      passwordHash,
      refreshTokenHash: null,
    };

    this.usersByEmail.set(user.email, user);
    this.usersById.set(user.id, user);

    const tokens = await this.issueAndStoreTokens(user);

    return {
      user: this.toSafeUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto): Promise<AuthSessionResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = this.usersByEmail.get(normalizedEmail);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, dto.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.issueAndStoreTokens(user);

    return {
      user: this.toSafeUser(user),
      ...tokens,
    };
  }

  async getProfile(userId: string): Promise<SafeUserResponse> {
    const user = this.usersById.get(userId);
    if (!user) {
      throw new UnauthorizedException('Unauthorized');
    }
    return this.toSafeUser(user);
  }

  async refreshTokens(dto: RefreshDto): Promise<TokenPairResponse> {
    if (!dto?.refreshToken) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    let payload: { sub?: string };
    try {
      payload = await this.jwtService.verifyAsync<{ sub: string }>(
        dto.refreshToken,
        {
          secret: this.refreshSecret,
          algorithms: ['HS256'],
        },
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = this.usersById.get(payload.sub);
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const isRefreshValid = await argon2.verify(
      user.refreshTokenHash,
      dto.refreshToken,
    );
    if (!isRefreshValid) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    return this.issueAndStoreTokens(user);
  }

  async logout(userId: string): Promise<{ message: string }> {
    const user = this.usersById.get(userId);
    if (user) {
      user.refreshTokenHash = null;
      this.usersById.set(user.id, user);
      this.usersByEmail.set(user.email, user);
    }

    return {
      message:
        'Logged out successfully. Refresh token revoked; any existing access token remains valid until expiry.',
    };
  }

  private async issueAndStoreTokens(
    user: AuthUserRecord,
  ): Promise<TokenPairResponse> {
    const accessPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };

    const refreshPayload = {
      sub: user.id,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.accessSecret,
        expiresIn: '15m',
        algorithm: 'HS256',
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.refreshSecret,
        expiresIn: '7d',
        algorithm: 'HS256',
      }),
    ]);

    user.refreshTokenHash = await argon2.hash(refreshToken);
    this.usersById.set(user.id, user);
    this.usersByEmail.set(user.email, user);

    return {
      accessToken,
      refreshToken,
    };
  }

  private toSafeUser(user: AuthUserRecord): SafeUserResponse {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles,
    };
  }
}
