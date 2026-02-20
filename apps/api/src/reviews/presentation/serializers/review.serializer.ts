import {
  ReviewListResponseDto,
  ReviewResponseDto,
} from '@/reviews/presentation/dtos/review-response.dto';
import { ReviewWithRelations } from '@/reviews/domain/interfaces/review-repository.interface';

export class ReviewSerializer {
  static toResponseDto(review: ReviewWithRelations): ReviewResponseDto {
    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      media: review.media ?? [],
      userName: review.user.name ?? '',
      userAvatarUrl: review.user.avatar ?? undefined,
      activityId: review.activityId,
      createdAt: review.createdAt,
    };
  }

  static toListResponseDto(
    reviews: ReviewWithRelations[],
  ): ReviewListResponseDto {
    return { reviews: reviews.map((r) => this.toResponseDto(r)) };
  }
}
