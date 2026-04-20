import { ActivitySerializer } from './activity.serializer';
import {
  ActivityAdminResponseDto,
  ActivityAdminListResponseDto,
  ActivityAdminSummaryDto,
} from '@/activity/presentation/dtos/activity-admin-response.dto';
import { ActivityWithAggregations } from '@/activity/domain/interfaces/activity.repository-interface';

export class ActivityAdminSerializer {
  static toAdminResponseDto(
    activity: ActivityWithAggregations,
  ): ActivityAdminResponseDto {
    const baseActivity = ActivitySerializer.toResponseDto(activity, {
      includeHiddenSellables: true,
      includePastSchedules: true,
      useNextSlotDate: false,
    });

    const summary: ActivityAdminSummaryDto = {
      participantCount: activity._aggregations.participantCount,
      totalRevenue: activity._aggregations.totalRevenue,
      approvedOrdersCount: activity._aggregations.approvedOrdersCount,
      totalOrdersCount: activity._aggregations.totalOrdersCount,
      occupationPercentage: activity._aggregations.occupationPercentage,
    };

    return {
      ...baseActivity,
      summary,
    };
  }

  static toAdminListResponseDto(
    activities: ActivityWithAggregations[],
  ): ActivityAdminListResponseDto {
    return {
      activities: activities.map((activity) =>
        this.toAdminResponseDto(activity),
      ),
    };
  }
}
