import {
  CreateOrderResponseDto,
  UpdateOrderResponseDto,
  OrderResponseDto,
  OrderListResponseDto,
  OrderItemResponseDto,
} from '@/order/presentation/dtos/order-response.dto';
import { Order, OrderItem } from '@prisma/client';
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
      amount: Number(order.amount),
      service: order.service,
      total: Number(order.total),
      date: order.date,
      ambassadorId: order.ambassadorId || undefined,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items
        ? order.items.map(this.toOrderItemResponseDto)
        : undefined,
    };
  }

  static toListResponseDto(orders: OrderWithItems[]): OrderListResponseDto {
    return {
      orders: orders.map(this.toResponseDto),
      total: orders.length,
    };
  }

  static toOrderItemResponseDto(item: OrderItem): OrderItemResponseDto {
    return {
      id: item.id,
      sellableId: item.sellableId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
      createdAt: item.createdAt,
    };
  }
}
