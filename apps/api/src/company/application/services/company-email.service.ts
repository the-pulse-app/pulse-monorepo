import { Injectable, Logger } from '@nestjs/common';
import { Company } from '@prisma/client';

import { EmailUrlService } from '@/email/application/services/email-url.service';
import { EmailServiceInterface } from '@/email/domain/interfaces/email-service.interface';

type CompanyProfileInviteType = 'employee' | 'employer';

@Injectable()
export class CompanyEmailService {
  private readonly logger = new Logger(CompanyEmailService.name);

  constructor(
    private readonly emailService: EmailServiceInterface,
    private readonly emailUrlService: EmailUrlService,
  ) {}

  async sendProfileInvitation(input: {
    company: Company;
    email: string;
    profileId: string;
    inviteType: CompanyProfileInviteType;
    contactName?: string | null;
  }): Promise<void> {
    if (input.inviteType === 'employer') {
      await this.sendEmployerInvitation(input);
      return;
    }

    await this.sendEmployeeInvitation(input);
  }

  async sendEmployeeInvitation(input: {
    company: Company;
    email: string;
    profileId: string;
  }): Promise<void> {
    try {
      await this.emailService.sendTemplate('customer-invitation', {
        to: input.email,
        subject: `Te invitaron a Pulse desde ${input.company.name}`,
        data: {
          company: {
            name: input.company.name,
          },
          signupUrl: this.emailUrlService.buildInviteUrl(),
          unsubscribeUrl: this.emailUrlService.getUnsubscribeUrl(),
        },
        metadata: {
          companyId: input.company.id,
          profileId: input.profileId,
        },
      });
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          event: 'company_invitation_email_failed',
          companyId: input.company.id,
          profileId: input.profileId,
          email: input.email,
          error: resolveErrorMessage(error),
        }),
      );
    }
  }

  async sendEmployerInvitation(input: {
    company: Company;
    email: string;
    profileId: string;
    contactName?: string | null;
  }): Promise<void> {
    try {
      await this.emailService.sendTemplate('onboarding-employer', {
        to: input.email,
        subject: `Te invitaron a Pulse MOVE desde ${input.company.name}`,
        data: {
          company: {
            name: input.company.name,
          },
          employer: {
            contactName: input.contactName ?? 'Hola',
          },
          moveDashboardUrl: this.emailUrlService.buildMoveDashboardUrl(),
          unsubscribeUrl: this.emailUrlService.getUnsubscribeUrl(),
        },
        metadata: {
          companyId: input.company.id,
          profileId: input.profileId,
        },
      });
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          event: 'company_invitation_email_failed',
          companyId: input.company.id,
          profileId: input.profileId,
          email: input.email,
          inviteType: 'employer',
          error: resolveErrorMessage(error),
        }),
      );
    }
  }
}

function resolveErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
