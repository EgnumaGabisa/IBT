import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: nodemailer.Transporter;
  private readonly fromAddress: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>("SMTP_HOST");
    const port = Number(this.configService.get<string>("SMTP_PORT") ?? 587);
    const user = this.configService.get<string>("SMTP_USER");
    const pass = this.configService.get<string>("SMTP_PASS");
    this.fromAddress = this.configService.get<string>("SMTP_FROM") ?? "\"Task Manager API\" <no-reply@example.com>";
    this.transporter = nodemailer.createTransport({ host: host || "smtp.ethereal.email", port, secure: port === 465, auth: user && pass ? { user, pass } : undefined });
  }

  private escapeHtml(v: string) {
    return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  async sendWelcomeEmail(to: string, name: string): Promise<{ sent: boolean }> {
    try {
      if (!this.configService.get<string>("SMTP_HOST")) return { sent: false };
      await this.transporter.sendMail({ from: this.fromAddress, to, subject: "Welcome to Task Manager API", text: `Hello ${name}`, html: `<p>Hello <strong>${this.escapeHtml(name)}</strong></p>` });
      return { sent: true };
    } catch (e) {
      this.logger.error("Mail failed", e instanceof Error ? e.stack : undefined);
      return { sent: false };
    }
  }
}
