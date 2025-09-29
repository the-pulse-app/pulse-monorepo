import { Activity, Order, OrderItem } from '@prisma/client';

export interface CreateOrderResponse {
  message: string;
  order: Order;
}

export interface UpdateOrderResponse {
  message: string;
  order: Order;
}

export interface OrderWithItems extends Order {
  items?: OrderItem[];
  activity?: Activity;
}

export interface FindOrdersOptions {
  userId?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  completedOrders: number;
}
