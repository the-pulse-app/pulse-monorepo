import { Review } from '@prisma/client';
import { ReviewListResponseDto, ReviewResponseDto } from '@/reviews/presentation/dtos/review-response.dto';

export class ReviewSerializer {
  static toResponseDto(review: Review): ReviewResponseDto {
    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      media: review.media ?? [],
      userName: review.userName,
      activityId: review.activityId,
      createdAt: review.createdAt,
    };
  }

  static toListResponseDto(reviews: Review[]): ReviewListResponseDto {
    return { reviews: reviews.map((r) => this.toResponseDto(r)) };
  }
}
