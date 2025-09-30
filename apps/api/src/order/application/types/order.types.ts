import {
  Activity,
  Category,
  Location,
  Order,
  OrderItem,
  Sellable,
} from '@prisma/client';

export interface CreateOrderResponse {
  message: string;
  order: Order;
}

export interface UpdateOrderResponse {
  message: string;
  order: Order;
}

export interface OrderWithItems extends Order {
  items?: Array<OrderItem & { sellable?: Sellable | null }>;
  activity?: Activity & {
    category?: Category | null;
    location?: Location | null;
  };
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
