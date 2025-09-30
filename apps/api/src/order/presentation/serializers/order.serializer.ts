import { get } from 'lodash';
import {
  CreateOrderResponseDto,
  UpdateOrderResponseDto,
  OrderResponseDto,
  OrderListResponseDto,
  OrderItemResponseDto,
} from '@/order/presentation/dtos/order-response.dto';
import { OrderItem } from '@prisma/client';
import {
  OrderWithItems,
  CreateOrderResponse,
  UpdateOrderResponse,
} from '@/order/application/types/order.types';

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
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      activity: order.activity,
      items: order.items
        ? order.items.map((item) => this.toOrderItemResponseDto(item))
        : undefined,
      activityId: order.activityId,
    };
  }

  static toListResponseDto(orders: OrderWithItems[]): OrderListResponseDto {
    return {
      orders: orders.map((order) => this.toResponseDto(order)),
      total: orders.length,
    };
  }

  static toOrderItemResponseDto(item: OrderItem): OrderItemResponseDto {
    const sellableName = get(item, 'sellable.name', '');
    return {
      id: item.id,
      sellableId: item.sellableId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
      sellableName,
    };
  }
}
