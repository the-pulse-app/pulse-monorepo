import { Order, OrderItem } from '@prisma/client';
import {
  OrderWithItems,
  FindOrdersOptions,
} from '@/order/application/types/order.types';

export abstract class OrderRepositoryInterface {
  abstract save(order: Partial<Order>): Promise<Order>;
  abstract findById(id: string): Promise<OrderWithItems | null>;
  abstract findAll(options?: FindOrdersOptions): Promise<OrderWithItems[]>;
  abstract findByUserId(userId: string): Promise<OrderWithItems[]>;
  abstract update(id: string, order: Partial<Order>): Promise<Order>;
  abstract delete(id: string): Promise<void>;
  abstract addOrderItem(orderItem: Partial<OrderItem>): Promise<OrderItem>;
  abstract removeOrderItem(id: string): Promise<void>;
  abstract updateOrderItem(
    id: string,
    orderItem: Partial<OrderItem>,
  ): Promise<OrderItem>;
  abstract findOrderItems(orderId: string): Promise<OrderItem[]>;
}
