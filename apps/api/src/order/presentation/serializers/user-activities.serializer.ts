import { groupBy } from 'lodash';
import type { OrderWithItems } from '@/order/application/types/order.types';
import {
  UserActivitiesResponseDto,
  UserActivitySummaryDto,
} from '@/order/presentation/dtos/user-activities-response.dto';

export class UserActivitiesSerializer {
  static toUserActivitiesResponse(
    orders: OrderWithItems[],
  ): UserActivitiesResponseDto {
    const grouped: Record<string, OrderWithItems[]> = groupBy<
      OrderWithItems,
      string
    >(orders, (order) => order.activityId);

    const activities: UserActivitySummaryDto[] = Object.entries(grouped).map(
      ([activityId, activityOrders]) => {
        const firstOrder = activityOrders[0];
        const activity = firstOrder?.activity;

        const totalAmount = activityOrders.reduce(
          (sum, order) => sum + Number(order.total),
          0,
        );

        return {
          activityId,
          activityTitle: activity?.title ?? null,
          activityBanner: activity?.banner ?? null,
          startDate: activity?.startDate ?? null,
          endDate: activity?.endDate ?? null,
          orderCount: activityOrders.length,
          totalAmount,
        };
      },
    );

    return {
      activities,
      total: activities.length,
    };
  }
}
