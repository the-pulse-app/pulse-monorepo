import type { Prisma } from '@prisma/client';
import {
  TicketActivitySummaryDto,
  TicketListResponseDto,
  TicketResponseDto,
  TicketScheduleSlotResponseDto,
  TicketSellableSummaryDto,
} from '@/order/presentation/dtos/ticket-response.dto';

type TicketItemWithRelations = Prisma.OrderItemGetPayload<{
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

export class TicketSerializer {
  static toResponseDto(item: TicketItemWithRelations): TicketResponseDto {
    const scheduleSlot: TicketScheduleSlotResponseDto | undefined =
      item.scheduleSlot
        ? {
            id: item.scheduleSlot.id,
            startDate: item.scheduleSlot.startDate,
            endDate: item.scheduleSlot.endDate,
          }
        : undefined;

    const activity: TicketActivitySummaryDto | undefined = item.activity
      ? {
          id: item.activity.id,
          title: item.activity.title ?? null,
          banner: item.activity.banner ?? null,
          startDate: item.activity.startDate ?? null,
          endDate: item.activity.endDate ?? null,
          locationName: item.activity.locationName ?? null,
        }
      : undefined;

    const sellable: TicketSellableSummaryDto = {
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
    items: TicketItemWithRelations[],
  ): TicketListResponseDto {
    return {
      tickets: items.map((item) => this.toResponseDto(item)),
      total: items.length,
    };
  }
}
