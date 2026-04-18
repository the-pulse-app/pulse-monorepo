import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { EmailService } from '@/email/application/services/email.service';
import { EmailGatewayInterface } from '@/email/domain/interfaces/email-gateway.interface';
import { EmailServiceInterface } from '@/email/domain/interfaces/email-service.interface';
import { BrevoSmtpEmailGateway } from '@/email/infrastructure/gateways/brevo-smtp-email.gateway';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    EmailService,
    {
      provide: EmailGatewayInterface,
      useClass: BrevoSmtpEmailGateway,
    },
    {
      provide: EmailServiceInterface,
      useExisting: EmailService,
    },
  ],
  exports: [EmailServiceInterface],
})
export class EmailModule {}
