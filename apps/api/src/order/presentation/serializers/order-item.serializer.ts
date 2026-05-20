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
import {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@/schedule/presentation/dtos/schedule-response.dto';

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

type OrderItemActivityWithRelations = Prisma.OrderItemGetPayload<{
  include: {
    sellable: true;
    scheduleSlot: true;
    activity: {
      include: {
        schedules: {
          include: {
            scheduleSlots: true;
          };
        };
      };
    };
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
    items: OrderItemActivityWithRelations[],
    currentUserId: string,
  ): OrderItemActivityItemsResponseDto {
    const serializedItems: OrderItemActivityItemDto[] = items.map((item) =>
      this.toActivityItemResponseDto(item, currentUserId),
    );
    const schedules = this.toSchedulesResponseDto(items[0]?.activity);

    return {
      items: serializedItems,
      totals: {
        totalCount: serializedItems.length,
        ownedCount: serializedItems.filter((item) => item.isOwnedByMe).length,
        sentCount: serializedItems.filter((item) => item.isSentByMe).length,
        receivedCount: serializedItems.filter((item) => item.isReceived).length,
      },
      schedules,
    };
  }

  static toActivityItemResponseDto(
    item: OrderItemActivityWithRelations,
    currentUserId: string,
  ): OrderItemActivityItemDto {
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
    const hasAvailableSchedules =
      item.activity?.schedules?.some((schedule) =>
        schedule.scheduleSlots.some(
          (slot) => slot.startDate > new Date() && slot.isActive,
        ),
      ) ?? false;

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
      needsScheduleAssignment:
        isOwnedByMe &&
        !item.scannedAt &&
        !item.scheduleSlot &&
        item.sellable?.type === 'access' &&
        hasAvailableSchedules,
      activity,
    };
  }

  private static toSchedulesResponseDto(
    activity?: OrderItemActivityWithRelations['activity'],
  ): ScheduleResponseDto[] {
    const now = new Date();

    return (activity?.schedules ?? []).reduce<ScheduleResponseDto[]>(
      (result, schedule) => {
        const slots: ScheduleSlotResponseDto[] = schedule.scheduleSlots
          .filter((slot) => slot.startDate > now)
          .map((slot) => ({
            id: slot.id,
            scheduleId: slot.scheduleId,
            startDate: slot.startDate,
            endDate: slot.endDate,
            maxOccupancy: slot.maxOccupancy,
            availableOccupancy: slot.availableOccupancy,
            isActive: slot.isActive,
            createdAt: slot.createdAt,
            updatedAt: slot.updatedAt,
          }));

        if (slots.length === 0) {
          return result;
        }

        result.push({
          id: schedule.id,
          activityId: schedule.activityId,
          type: schedule.type,
          name: schedule.name ?? null,
          description: schedule.description ?? null,
          startDate: schedule.startDate ?? null,
          endDate: schedule.endDate ?? null,
          occurrences: schedule.occurrences ?? null,
          recurrencePattern: schedule.recurrencePattern ?? null,
          recurrenceStart: schedule.recurrenceStart ?? null,
          recurrenceEnd: schedule.recurrenceEnd ?? null,
          recurrenceConfig: schedule.recurrenceConfig ?? null,
          createdAt: schedule.createdAt,
          updatedAt: schedule.updatedAt,
          slots,
        });

        return result;
      },
      [],
    );
  }
}
