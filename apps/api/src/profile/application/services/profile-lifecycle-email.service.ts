import { Injectable, Logger } from '@nestjs/common';
import { UserProfile, UserProfileType } from '@prisma/client';

import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { EmailUrlService } from '@/email/application/services/email-url.service';
import { EmailServiceInterface } from '@/email/domain/interfaces/email-service.interface';
import { GetLedgerBalanceUseCase } from '@/ledger/application/use-cases/get-ledger-balance.use-case';

type UserProfileWithUser = UserProfile & {
  user?: {
    email?: string | null;
  } | null;
};

@Injectable()
export class ProfileLifecycleEmailService {
  private readonly logger = new Logger(ProfileLifecycleEmailService.name);

  constructor(
    private readonly emailService: EmailServiceInterface,
    private readonly emailUrlService: EmailUrlService,
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly getLedgerBalanceUseCase: GetLedgerBalanceUseCase,
  ) {}

  async sendWelcomeForProfile(profile: UserProfile): Promise<void> {
    try {
      const profileWithUser = profile as UserProfileWithUser;
      const recipientEmail = profileWithUser.user?.email ?? null;

      if (!recipientEmail) {
        this.logger.warn(
          `No enviamos onboarding para ${profile.id} porque falta el email del usuario.`,
        );
        return;
      }

      switch (profile.type) {
        case UserProfileType.customer:
          await this.sendCustomerOnboarding(profileWithUser, recipientEmail);
          return;
        case UserProfileType.employer:
          await this.sendEmployerOnboarding(profileWithUser, recipientEmail);
          return;
        case UserProfileType.organizer:
          await this.sendOrganizerOnboarding(profileWithUser, recipientEmail);
          return;
        default:
          return;
      }
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          event: 'profile_lifecycle_email_failed',
          profileId: profile.id,
          profileType: profile.type,
          userId: profile.userId,
          companyId: profile.companyId ?? null,
          error: resolveErrorMessage(error),
        }),
      );
    }
  }

  private async sendCustomerOnboarding(
    profile: UserProfileWithUser,
    recipientEmail: string,
  ): Promise<void> {
    const company = profile.companyId
      ? await this.companyRepository.findById(profile.companyId)
      : null;
    const companyName = company?.name ?? 'Pulse';
    const balance = profile.ledgerId
      ? (await this.getLedgerBalanceUseCase.execute(profile.ledgerId)).balance
      : 0;
    const hasCredits = balance > 0;

    await this.emailService.sendTemplate('onboarding-customer', {
      to: recipientEmail,
      subject: 'Tu aventura empieza aca',
      scenarioId: hasCredits ? 'credits' : 'default',
      data: {
        company: {
          name: companyName,
        },
        customer: {
          name: profile.name ?? 'Hola',
        },
        ...(hasCredits
          ? {
              ledger: {
                credits: formatInteger(balance),
              },
            }
          : {}),
        exploreUrl: this.emailUrlService.buildActivitiesUrl(),
        unsubscribeUrl: this.emailUrlService.getUnsubscribeUrl(),
      },
      metadata: {
        profileId: profile.id,
        userId: profile.userId,
        companyId: profile.companyId ?? null,
      },
    });
  }

  private async sendEmployerOnboarding(
    profile: UserProfileWithUser,
    recipientEmail: string,
  ): Promise<void> {
    if (!profile.companyId) {
      this.logger.warn(
        `No enviamos onboarding employer para ${profile.id} porque falta companyId.`,
      );
      return;
    }

    const company = await this.companyRepository.findById(profile.companyId);

    if (!company) {
      this.logger.warn(
        `No enviamos onboarding employer para ${profile.id} porque no encontramos la empresa ${profile.companyId}.`,
      );
      return;
    }

    await this.emailService.sendTemplate('onboarding-employer', {
      to: recipientEmail,
      subject: 'Bienvenido a Pulse MOVE',
      data: {
        company: {
          name: company.name,
        },
        employer: {
          contactName: profile.name ?? 'Hola',
        },
        moveDashboardUrl: this.emailUrlService.buildMoveDashboardUrl(),
        unsubscribeUrl: this.emailUrlService.getUnsubscribeUrl(),
      },
      metadata: {
        profileId: profile.id,
        userId: profile.userId,
        companyId: profile.companyId,
      },
    });
  }

  private async sendOrganizerOnboarding(
    profile: UserProfileWithUser,
    recipientEmail: string,
  ): Promise<void> {
    await this.emailService.sendTemplate('onboarding-organizer', {
      to: recipientEmail,
      subject: 'Bienvenido a Pulse',
      data: {
        organizer: {
          name: profile.name ?? 'Hola',
        },
        dashboardUrl: this.emailUrlService.buildDashboardUrl(),
        unsubscribeUrl: this.emailUrlService.getUnsubscribeUrl(),
      },
      metadata: {
        profileId: profile.id,
        userId: profile.userId,
      },
    });
  }
}

function formatInteger(value: number): string {
  return new Intl.NumberFormat('es-AR').format(value);
}

function resolveErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
