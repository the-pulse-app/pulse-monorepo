import { Injectable, BadRequestException } from '@nestjs/common';
import { ReviewDomainService } from '@/reviews/domain/services/review.domain-service';
import { ReviewRepositoryInterface } from '@/reviews/domain/interfaces/review-repository.interface';
import { CreateReviewRequestDto } from '@/reviews/presentation/dtos/create-review.dto';
import { UserProfile } from '@prisma/client';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';

@Injectable()
export class CreateReviewUseCase {
  constructor(
    private readonly reviewDomainService: ReviewDomainService,
    private readonly reviewRepository: ReviewRepositoryInterface,
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async execute(
    createReviewDto: CreateReviewRequestDto,
    customerProfile: UserProfile | null,
  ) {
    if (!customerProfile?.id) {
      throw new BadRequestException(
        'Necesitás un perfil de cliente para crear una reseña',
      );
    }

    const { rating, comment, media, activityId } = createReviewDto;

    const normalizedComment = comment.trim();
    const normalizedMedia = media ?? [];
    const userId = customerProfile.id;
    const activity = await this.activityRepository.findByReference(activityId);

    if (!activity) {
      throw new BadRequestException('No encontramos la actividad');
    }

    const { canCreate, reason } =
      this.reviewDomainService.validateReviewCreation(
        rating,
        normalizedComment,
        normalizedMedia,
      );

    if (!canCreate) {
      throw new BadRequestException(reason || 'No se pudo crear la reseña');
    }

    // PRD: 1 review por usuario por actividad
    const existing = await this.reviewRepository.findByUserAndActivity(
      userId,
      activity.id,
    );

    if (existing) {
      throw new BadRequestException(
        'Ya dejaste una reseña para esta actividad',
      );
    }

    const savedReview = await this.reviewRepository.save({
      rating,
      comment: normalizedComment,
      media: normalizedMedia,
      user: { connect: { id: userId } },
      activity: { connect: { id: activity.id } },
    });
    console.log(
      '🚀 ~ CreateReviewUseCase ~ execute ~ savedReview:',
      savedReview,
    );

    return {
      message: 'Reseña creada con éxito',
      review: savedReview,
    };
  }
}
