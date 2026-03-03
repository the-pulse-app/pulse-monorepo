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
        const nextScheduleSlot = this.getNextUserSlot(activityOrders);
        const representativeOrder =
          this.getRepresentativeOrder(activityOrders) ?? firstOrder;

        const totalAmount = activityOrders.reduce(
          (sum, order) => sum + Number(order.total),
          0,
        );

        return {
          activityId,
          activityTitle: activity?.title ?? null,
          activityBanner: activity?.banner ?? null,
          startDate: nextScheduleSlot?.startDate ?? activity?.startDate ?? null,
          endDate: nextScheduleSlot?.endDate ?? activity?.endDate ?? null,
          locationName: activity?.locationName ?? null,
          orderCount: activityOrders.length,
          totalAmount,
          orderId: representativeOrder?.id ?? null,
          orderStatus: representativeOrder?.status ?? null,
          paymentMethod: representativeOrder?.paymentMethod ?? null,
          hasBankTransferReceipt: Boolean(
            representativeOrder?.bankTransferReceiptPath,
          ),
          bankTransferInstructionsMarkdown:
            activity?.organizer?.organization
              ?.bankTransferInstructionsMarkdown ?? null,
        };
      },
    );

    return {
      activities,
      total: activities.length,
    };
  }

  private static getNextUserSlot(
    orders: OrderWithItems[],
  ): { startDate: Date; endDate: Date } | null {
    const now = new Date();
    const upcomingSlots = orders
      .flatMap((order) => order.items ?? [])
      .map((item) => item.scheduleSlot)
      .filter((slot): slot is NonNullable<typeof slot> => {
        if (!slot?.startDate || !slot?.endDate) {
          return false;
        }
        return slot.startDate > now;
      })
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    if (upcomingSlots.length > 0) {
      return {
        startDate: upcomingSlots[0].startDate,
        endDate: upcomingSlots[0].endDate,
      };
    }

    return null;
  }

  private static getRepresentativeOrder(
    orders: OrderWithItems[],
  ): OrderWithItems | null {
    const sortedOrders = [...orders].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );

    return (
      sortedOrders.find(
        (order) =>
          order.status === 'pending' && order.paymentMethod === 'bank_transfer',
      ) ??
      sortedOrders.find((order) => order.status === 'pending') ??
      sortedOrders[0] ??
      null
    );
  }
}
