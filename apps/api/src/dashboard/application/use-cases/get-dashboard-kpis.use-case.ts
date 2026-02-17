import { Injectable } from '@nestjs/common';
import { ActivityRepositoryInterface } from '../../../activity/domain/interfaces/activity.repository-interface';
import { OrderRepositoryInterface } from '../../../order/domain/interfaces/order.repository-interface';
import { ReviewRepositoryInterface } from '../../../reviews/domain/interfaces/review-repository.interface';

type GetDashboardKpisResult = {
  totalRevenue: number;
  activeExperiences: number;
  totalParticipants: number;
  upcomingThisMonth: number;
  averageRating: number;
  reviewsCount: number;
};

@Injectable()
export class GetDashboardKpisUseCase {
  constructor(
    private readonly activityRepository: ActivityRepositoryInterface,
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly reviewRepository: ReviewRepositoryInterface,
  ) {}

  async execute(params: {
    organizerProfileId?: string | null;
  }): Promise<GetDashboardKpisResult> {
    const organizerProfileId = params.organizerProfileId ?? null;

    const now = new Date();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const [
      activeExperiences,
      upcomingThisMonth,
      totalRevenue,
      totalParticipants,
      reviewAgg,
    ] = await Promise.all([
      this.activityRepository.countByOrganizerAndStatus({
        organizerId: organizerProfileId,
        status: 'active',
      }),
      this.activityRepository.countByOrganizerAndStartDateRange({
        organizerId: organizerProfileId,
        startDateGte: now,
        startDateLte: endOfMonth,
      }),
      this.orderRepository.getApprovedRevenueTotalCents({
        organizerId: organizerProfileId,
      }),
      this.orderRepository.countDistinctApprovedParticipants({
        organizerId: organizerProfileId,
      }),
      this.reviewRepository.getAggregationsByOrganizer({
        organizerId: organizerProfileId,
      }),
    ]);

    const averageRatingRaw = reviewAgg.averageRating ?? 0;
    const averageRating = Math.round(Number(averageRatingRaw) * 10) / 10;
    const reviewsCount = reviewAgg.reviewsCount ?? 0;

    return {
      totalRevenue,
      activeExperiences,
      totalParticipants,
      upcomingThisMonth,
      averageRating,
      reviewsCount,
    };
  }
}
