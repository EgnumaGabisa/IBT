import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { MailService } from "../mail/mail.service";
import { UsersService } from "../users/users.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService, private readonly jwtService: JwtService, private readonly mailService: MailService) {}

  async register(dto: RegisterDto) {
    if (this.usersService.findByEmail(dto.email)) throw new ConflictException("Email is already registered");
    const u = await this.usersService.create(dto);
    try { await this.mailService.sendWelcomeEmail(u.email, u.name); } catch {}
    return { id: u.id, name: u.name, email: u.email };
  }

  async login(dto: LoginDto) {
    const u = this.usersService.findByEmail(dto.email);
    if (!u || !(await bcrypt.compare(dto.password, u.passwordHash))) throw new UnauthorizedException("Invalid email or password");
    return { access_token: await this.jwtService.signAsync({ sub: u.id, email: u.email, role: u.role }) };
  }
}
