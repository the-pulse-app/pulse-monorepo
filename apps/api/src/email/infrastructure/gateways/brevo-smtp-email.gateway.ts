import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { SendHtmlEmailInput } from '@/email/application/types/email.types';
import { EmailGatewayInterface } from '@/email/domain/interfaces/email-gateway.interface';

type MailTransport = {
  sendMail(input: {
    from: string;
    to: string;
    subject: string;
    html: string;
  }): Promise<unknown>;
};

type NodemailerModule = {
  createTransport(input: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    };
  }): MailTransport;
};

const DEFAULT_EMAIL_HOST = 'smtp-relay.brevo.com';
const DEFAULT_EMAIL_PORT = 587;

@Injectable()
export class BrevoSmtpEmailGateway implements EmailGatewayInterface {
  private readonly logger = new Logger(BrevoSmtpEmailGateway.name);
  private readonly transporter: MailTransport | null;
  private readonly fromAddress: string | null;

  constructor(private readonly configService: ConfigService) {
    const host =
      this.configService.get<string>('EMAIL_HOST') ?? DEFAULT_EMAIL_HOST;
    const portValue = this.configService.get<string>('EMAIL_PORT');
    const port = portValue ? Number(portValue) : DEFAULT_EMAIL_PORT;
    const user = this.configService.get<string>('EMAIL_USER') ?? '';
    const pass = this.configService.get<string>('EMAIL_PASSWORD') ?? '';
    const from = this.configService.get<string>('EMAIL_FROM') ?? '';
    const fromName = this.configService.get<string>('EMAIL_FROM_NAME') ?? '';

    const missingConfig = [
      !user ? 'EMAIL_USER' : null,
      !pass ? 'EMAIL_PASSWORD' : null,
      !from ? 'EMAIL_FROM' : null,
      Number.isNaN(port) ? 'EMAIL_PORT' : null,
    ].filter(Boolean);

    if (missingConfig.length > 0) {
      this.transporter = null;
      this.fromAddress = null;
      this.logger.warn(
        `Email deshabilitado: faltan variables ${missingConfig.join(', ')}`,
      );
      return;
    }

    const nodemailer = this.loadNodemailer();
    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
    this.fromAddress = fromName ? `"${fromName}" <${from}>` : from;
  }

  async sendHtml(input: SendHtmlEmailInput): Promise<void> {
    if (!this.transporter || !this.fromAddress) {
      throw new Error('El transporte de email no está configurado.');
    }

    await this.transporter.sendMail({
      from: this.fromAddress,
      to: input.to,
      subject: input.subject,
      html: input.html,
    });
  }

  private loadNodemailer(): NodemailerModule {
    // Keep the dependency lazy so tests can mock it without installing it locally.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('nodemailer') as NodemailerModule;
  }
}
