import { Injectable } from '@nestjs/common';
import { ReviewRepositoryInterface } from '@/reviews/domain/interfaces/review-repository.interface';

@Injectable()
export class FindReviewUseCase {
  constructor(private readonly reviewRepository: ReviewRepositoryInterface) {}

  async findById(id: string) {
    const review = await this.reviewRepository.findById(id);
    return { review };
  }

  async findWithFilters(filters: { activityId?: string }) {
    const reviews = await this.reviewRepository.findWithFilters(filters);
    return { reviews };
  }
}
