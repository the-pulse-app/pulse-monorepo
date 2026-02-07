import { get } from 'lodash';
import {
  CreateOrderResponseDto,
  UpdateOrderResponseDto,
  OrderResponseDto,
  OrderListResponseDto,
  OrderItemResponseDto,
  OrderItemScheduleSlotResponseDto,
  OrderActivitySummaryDto,
} from '@/order/presentation/dtos/order-response.dto';
import {
  OrderWithItems,
  CreateOrderResponse,
  UpdateOrderResponse,
} from '@/order/application/types/order.types';

type OrderItemWithRelations = NonNullable<OrderWithItems['items']>[number];

export class OrderSerializer {
  static toCreateResponseDto(
    response: CreateOrderResponse,
  ): CreateOrderResponseDto {
    return {
      message: response.message,
      order: response.order,
    };
  }

  static toUpdateResponseDto(
    response: UpdateOrderResponse,
  ): UpdateOrderResponseDto {
    return {
      message: response.message,
      order: response.order,
    };
  }

  static toResponseDto(order: OrderWithItems): OrderResponseDto {
    const activity: OrderActivitySummaryDto | undefined = order.activity
      ? {
          id: order.activity.id,
          title: order.activity.title,
          banner: order.activity.banner,
          startDate: order.activity.startDate,
          endDate: order.activity.endDate,
          locationName: order.activity.locationName ?? null,
        }
      : undefined;

    return {
      id: order.id,
      userId: order.userId,
      subtotal: Number(order.subtotal),
      service: Number(order.service),
      total: Number(order.total),
      status: order.status,
      date: order.date,
      ambassadorId: order.ambassadorId || undefined,
      paymentUrl: order.paymentUrl || undefined,
      paymentAccountType: order.paymentAccountType,
      paymentAccountId: order.paymentAccountId,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items
        ? order.items.map((item) => this.toOrderItemResponseDto(item))
        : undefined,
      activityId: order.activityId,
      activity,
    };
  }

  static toListResponseDto(orders: OrderWithItems[]): OrderListResponseDto {
    return {
      orders: orders.map((order) => this.toResponseDto(order)),
      total: orders.length,
    };
  }

  static toOrderItemResponseDto(
    item: OrderItemWithRelations,
  ): OrderItemResponseDto {
    const sellableName = get(item, 'sellable.name', '');
    const scheduleSlot: OrderItemScheduleSlotResponseDto | undefined =
      item.scheduleSlot
        ? {
            id: item.scheduleSlot.id,
            startDate: item.scheduleSlot.startDate,
            endDate: item.scheduleSlot.endDate,
          }
        : undefined;
    return {
      id: item.id,
      sellableId: item.sellableId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
      sellableName,
      sellableType: get(item, 'sellable.type', null),
      transferable: get(item, 'sellable.transferable', null),
      scannedAt: item.scannedAt ?? null,
      ownerUserId: item.userId ?? null,
      receivedFromName: item.receivedFromName ?? null,
      scheduleSlot,
    };
  }
}
