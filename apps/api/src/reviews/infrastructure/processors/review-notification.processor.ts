import { Injectable, Logger } from '@nestjs/common';
/*
import { Cron } from '@nestjs/schedule';
*/
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class ReviewNotificationProcessor {
  private readonly logger = new Logger(ReviewNotificationProcessor.name);

  constructor(private readonly prisma: PrismaService) {}

  // Cada 15 minutos
  //@Cron('*/15 * * * *')
  async handle() {
    const now = new Date();
    const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;
    const threshold = new Date(now.getTime() - ONE_DAY_IN_MS);

    const activities = await this.prisma.activity.findMany({
      where: {
        endDate: { lte: threshold },
      },
      select: { id: true, title: true },
      take: 50,
    });

    if (activities.length === 0) return;

    this.logger.log(
      `Found ${activities.length} activities eligible for reviews`,
    );
  }
}
