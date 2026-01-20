import { Injectable } from '@nestjs/common';
import {
  ReviewFilters,
  ReviewRepositoryInterface,
  ReviewWithRelations,
} from '@/reviews/domain/interfaces/review-repository.interface';

@Injectable()
export class FindReviewUseCase {
  constructor(private readonly reviewRepository: ReviewRepositoryInterface) {}

  async findById(id: string): Promise<{ review: ReviewWithRelations | null }> {
    const review = await this.reviewRepository.findById(id);
    return { review };
  }

  async findWithFilters(
    filters: ReviewFilters,
  ): Promise<{ reviews: ReviewWithRelations[] }> {
    const reviews = await this.reviewRepository.findWithFilters(filters);
    return { reviews };
  }
}
