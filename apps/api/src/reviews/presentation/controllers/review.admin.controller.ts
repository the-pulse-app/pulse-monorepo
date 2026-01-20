import { Controller, Post } from '@nestjs/common';
import { SendReviewNotificationsUseCase } from '@/reviews/application/use-cases/sendreview-notifications.usecase';

@Controller('api/reviews-admin')
export class ReviewsAdminController {
  constructor(
    private readonly sendReviewNotifications: SendReviewNotificationsUseCase,
  ) {}

  @Post('send-review-notifications')
  async sendReviewNotificationsNow() {
    return this.sendReviewNotifications.execute();
  }
}
