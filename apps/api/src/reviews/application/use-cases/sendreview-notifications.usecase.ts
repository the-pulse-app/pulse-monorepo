import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { EmailUrlService } from '@/email/application/services/email-url.service';

@Injectable()
export class SendReviewNotificationsUseCase {
  private readonly logger = new Logger(SendReviewNotificationsUseCase.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailUrlService: EmailUrlService,
  ) {}

  async execute() {
    const now = new Date();
    const threshold = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const activities = await this.prisma.activity.findMany({
      where: {
        endDate: { lte: threshold },
      },
      select: { id: true, title: true },
      take: 50,
    });

    if (activities.length === 0) {
      return { eligibleActivities: 0, notified: 0 };
    }

    this.logger.log(
      `Found ${activities.length} activities eligible for reviews`,
    );

    const reviewTargets = activities.map((activity) => ({
      activityId: activity.id,
      title: activity.title,
      reviewUrl: this.emailUrlService.buildReviewUrl(
        activity.title,
        activity.id,
      ),
    }));

    // TODO: acá iría la lógica real:
    // - buscar asistentes/compras
    // - chequear si ya se notificó
    // - crear notificaciones (IPNS / tu sistema)
    // - registrar "sent"

    return {
      eligibleActivities: activities.length,
      notified: 0,
      reviewTargets,
    };
  }
}
