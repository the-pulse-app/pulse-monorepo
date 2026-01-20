import { Injectable, BadRequestException } from '@nestjs/common';
import { ReviewDomainService } from '@/reviews/domain/services/review.domain-service';
import { ReviewRepositoryInterface } from '@/reviews/domain/interfaces/review-repository.interface';
import { CreateReviewRequestDto } from '@/reviews/presentation/dtos/create-review.dto';
import { UserProfile } from '@prisma/client';

@Injectable()
export class CreateReviewUseCase {
  constructor(
    private readonly reviewDomainService: ReviewDomainService,
    private readonly reviewRepository: ReviewRepositoryInterface,
  ) {}

  async execute(
    createReviewDto: CreateReviewRequestDto,
    customerProfile: UserProfile | null,
  ) {
    if (!customerProfile?.id) {
      throw new BadRequestException(
        'Customer profile is required to create a review',
      );
    }

    const { rating, comment, media, activityId } = createReviewDto;

    const normalizedComment = comment.trim();
    const normalizedMedia = media ?? [];
    const userId = customerProfile.id;

    const { canCreate, reason } =
      this.reviewDomainService.validateReviewCreation(
        rating,
        normalizedComment,
        normalizedMedia,
      );

    if (!canCreate) {
      throw new BadRequestException(reason || 'Review cannot be created');
    }

    // PRD: 1 review por usuario por actividad
    const existing = await this.reviewRepository.findByUserAndActivity(
      userId,
      activityId,
    );

    if (existing) {
      throw new BadRequestException('User already reviewed this activity');
    }

    const savedReview = await this.reviewRepository.save({
      rating,
      comment: normalizedComment,
      media: normalizedMedia,
      user: { connect: { id: userId } },
      activity: { connect: { id: activityId } },
    });
    console.log(
      '🚀 ~ CreateReviewUseCase ~ execute ~ savedReview:',
      savedReview,
    );

    return {
      message: 'Review created successfully',
      review: savedReview,
    };
  }
}
