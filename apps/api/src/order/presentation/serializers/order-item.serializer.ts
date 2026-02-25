import type { Prisma } from '@prisma/client';
import {
  OrderItemActivitySummaryDto,
  OrderItemListResponseDto,
  OrderItemResponseDto,
  OrderItemScheduleSlotResponseDto,
  OrderItemSellableSummaryDto,
} from '@/order/presentation/dtos/order-item-response.dto';
import {
  OrderItemActivityItemDto,
  OrderItemActivityItemsResponseDto,
} from '@/order/presentation/dtos/order-item-activity-items.dto';

type OrderItemWithRelations = Prisma.OrderItemGetPayload<{
  include: {
    sellable: true;
    scheduleSlot: true;
    activity: true;
    order: {
      select: {
        userId: true;
      };
    };
  };
}>;

export class OrderItemSerializer {
  static toResponseDto(item: OrderItemWithRelations): OrderItemResponseDto {
    const scheduleSlot: OrderItemScheduleSlotResponseDto | undefined =
      item.scheduleSlot
        ? {
            id: item.scheduleSlot.id,
            startDate: item.scheduleSlot.startDate,
            endDate: item.scheduleSlot.endDate,
          }
        : undefined;

    const activity: OrderItemActivitySummaryDto | undefined = item.activity
      ? {
          id: item.activity.id,
          title: item.activity.title ?? null,
          banner: item.activity.banner ?? null,
          startDate: item.activity.startDate ?? null,
          endDate: item.activity.endDate ?? null,
          locationName: item.activity.locationName ?? null,
        }
      : undefined;

    const sellable: OrderItemSellableSummaryDto = {
      id: item.sellableId,
      name: item.sellable?.name ?? '',
      type: item.sellable?.type ?? null,
    };

    const ownerUserId = item.userId ?? item.order?.userId ?? '';

    return {
      id: item.id,
      orderId: item.orderId,
      activityId: item.activityId,
      ownerUserId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
      scannedAt: item.scannedAt ?? null,
      status: item.scannedAt ? 'used' : 'active',
      sellable,
      scheduleSlot,
      activity,
    };
  }

  static toListResponseDto(
    items: OrderItemWithRelations[],
  ): OrderItemListResponseDto {
    return {
      items: items.map((item) => this.toResponseDto(item)),
      total: items.length,
    };
  }

  static toActivityItemsResponseDto(
    items: OrderItemWithRelations[],
    currentUserId: string,
  ): OrderItemActivityItemsResponseDto {
    const serializedItems: OrderItemActivityItemDto[] = items.map((item) => {
      const ownerUserId = item.userId ?? item.order?.userId ?? null;
      const isBoughtByMe = item.order?.userId === currentUserId;
      const isOwnedByMe = ownerUserId === currentUserId;
      const isSentByMe = isBoughtByMe && !isOwnedByMe;
      const isReceived = !isBoughtByMe && isOwnedByMe;

      const scheduleSlot: OrderItemScheduleSlotResponseDto | undefined =
        item.scheduleSlot
          ? {
              id: item.scheduleSlot.id,
              startDate: item.scheduleSlot.startDate,
              endDate: item.scheduleSlot.endDate,
            }
          : undefined;

      const activity: OrderItemActivitySummaryDto | undefined = item.activity
        ? {
            id: item.activity.id,
            title: item.activity.title ?? null,
            banner: item.activity.banner ?? null,
            startDate: item.activity.startDate ?? null,
            endDate: item.activity.endDate ?? null,
            locationName: item.activity.locationName ?? null,
          }
        : undefined;

      return {
        id: item.id,
        orderId: item.orderId,
        activityId: item.activityId,
        ownerUserId,
        receivedFromName: item.receivedFromName ?? null,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        totalPrice: Number(item.totalPrice),
        transferable: item.sellable?.transferable ?? null,
        scannedAt: item.scannedAt ?? null,
        status: item.scannedAt ? 'used' : 'active',
        isBoughtByMe,
        isOwnedByMe,
        isSentByMe,
        isReceived,
        sellable: {
          id: item.sellableId,
          name: item.sellable?.name ?? '',
          type: item.sellable?.type ?? null,
        },
        scheduleSlot,
        activity,
      };
    });

    return {
      items: serializedItems,
      totals: {
        totalCount: serializedItems.length,
        ownedCount: serializedItems.filter((item) => item.isOwnedByMe).length,
        sentCount: serializedItems.filter((item) => item.isSentByMe).length,
        receivedCount: serializedItems.filter((item) => item.isReceived).length,
      },
    };
  }
}
