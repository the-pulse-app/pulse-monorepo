import { Module } from '@nestjs/common';
import { ReviewController } from './presentation/controllers/review.api.controller';

import { CreateReviewUseCase } from './application/use-cases/create-review.use-case';
import { FindReviewUseCase } from './application/use-cases/find-review.use-case';

import { ReviewDomainService } from './domain/services/review.domain-service';
import { ReviewRepositoryInterface } from './domain/interfaces/review-repository.interface';
import { ReviewPrismaRepository } from './infrastructure/persistence/prisma/repositories/review-prisma.repository';

import { PrismaModule } from '@/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { ReviewNotificationProcessor } from './infrastructure/processors/review-notification.processor';
import { SendReviewNotificationsUseCase } from './application/use-cases/sendreview-notifications.usecase';
import { ReviewsAdminController } from './presentation/controllers/review.admin.controller';
import { ActivityModule } from '@/activity/activity.module';
import { EmailModule } from '@/email/email.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SupabaseModule,
    ActivityModule,
    EmailModule,
  ],
  controllers: [ReviewController, ReviewsAdminController],
  providers: [
    // Use Cases
    CreateReviewUseCase,
    FindReviewUseCase,
    SendReviewNotificationsUseCase,

    // Domain Services
    ReviewDomainService,

    // Infrastructure
    {
      provide: ReviewRepositoryInterface,
      useClass: ReviewPrismaRepository,
    },
  ],
  exports: [ReviewDomainService, ReviewRepositoryInterface],
})
export class ReviewModule {}
