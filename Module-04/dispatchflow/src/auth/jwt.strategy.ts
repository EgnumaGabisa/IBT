import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { usersStore } from './auth.types.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_ACCESS_SECRET') || 'dev_access_secret',
    });
  }

  validate(payload: { sub: string; email: string; role: string }) {
    const user = usersStore.get(payload.sub);
    if (user === undefined) throw new UnauthorizedException('User not found');
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }
}
