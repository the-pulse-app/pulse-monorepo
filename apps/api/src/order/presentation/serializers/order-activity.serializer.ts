import { groupBy } from 'lodash';
import type { Activity, Category, Location, OrderItem } from '@prisma/client';
import type { OrderWithItems } from '@/order/application/types/order.types';
import {
  ActivityAggregatedItemDto,
  ActivityOrderDto,
  ActivityOrderItemDto,
  ActivityOrdersResponseDto,
  ActivitySummaryDto,
} from '@/order/presentation/dtos/order-activity-response.dto';

export class OrderActivitySerializer {
  static toActivityOrdersResponse(
    orders: OrderWithItems[],
  ): ActivityOrdersResponseDto[] {
    const grouped: Record<string, OrderWithItems[]> = groupBy<
      OrderWithItems,
      string
    >(orders, (order) => order.activityId);

    return Object.entries(grouped).map(([activityId, activityOrders]) => {
      const activitySummary = this.toActivitySummary(
        activityOrders[0]?.activity,
      );

      const aggregatedItemsMap = new Map<string, ActivityAggregatedItemDto>();

      const ordersDto: ActivityOrderDto[] = activityOrders.map((order) => {
        const orderItems = (order.items || []).map((item) => {
          const itemDto = this.toActivityOrderItemDto(item, order.id);

          const current = aggregatedItemsMap.get(item.sellableId) ?? {
            sellableId: item.sellableId,
            sellableName: itemDto.sellableName,
            totalQuantity: 0,
            totalRevenue: 0,
          };

          current.totalQuantity += item.quantity;
          current.totalRevenue += Number(item.totalPrice);
          current.sellableName = current.sellableName || itemDto.sellableName;
          aggregatedItemsMap.set(item.sellableId, current);

          return itemDto;
        });

        return {
          id: order.id,
          activityId: order.activityId,
          subtotal: Number(order.subtotal),
          service: Number(order.service),
          total: Number(order.total),
          status: order.status,
          date: order.date,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
          paymentUrl: order.paymentUrl ?? null,
          ambassadorId: order.ambassadorId ?? null,
          items: orderItems,
        };
      });

      const aggregatedItems = Array.from(aggregatedItemsMap.values());

      return {
        activityId,
        activity: activitySummary,
        orders: ordersDto,
        items: aggregatedItems,
      };
    });
  }

  private static toActivitySummary(
    activity?: Activity & {
      category?: Category | null;
      location?: Location | null;
    },
  ): ActivitySummaryDto | null {
    if (!activity) {
      return null;
    }

    return {
      id: activity.id,
      title: activity.title,
      banner: activity.banner,
      startDate: activity.startDate,
      endDate: activity.endDate,
      category: activity.category
        ? {
            id: activity.category.id,
            name: activity.category.name,
          }
        : null,
      location: activity.location
        ? {
            id: activity.location.id,
            name: activity.location.name,
            address: activity.location.address,
          }
        : null,
    };
  }

  private static toActivityOrderItemDto(
    item: OrderItem & { sellable?: { name?: string | null } | null },
    orderId: string,
  ): ActivityOrderItemDto {
    return {
      id: item.id,
      orderId,
      sellableId: item.sellableId,
      sellableName: item.sellable?.name ?? undefined,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
    };
  }
}
