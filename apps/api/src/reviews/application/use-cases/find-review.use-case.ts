import { Injectable } from '@nestjs/common';
import {
  ReviewFilters,
  ReviewRepositoryInterface,
  ReviewWithRelations,
} from '@/reviews/domain/interfaces/review-repository.interface';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';

@Injectable()
export class FindReviewUseCase {
  constructor(
    private readonly reviewRepository: ReviewRepositoryInterface,
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async findById(id: string): Promise<{ review: ReviewWithRelations | null }> {
    const review = await this.reviewRepository.findById(id);
    return { review };
  }

  async findWithFilters(
    filters: ReviewFilters,
  ): Promise<{ reviews: ReviewWithRelations[] }> {
    let resolvedFilters = filters;

    if (filters.activityId) {
      const activity = await this.activityRepository.findByReference(
        filters.activityId,
      );

      if (!activity) {
        return { reviews: [] };
      }

      resolvedFilters = {
        ...filters,
        activityId: activity.id,
      };
    }

    const reviews =
      await this.reviewRepository.findWithFilters(resolvedFilters);
    return { reviews };
  }
}
