import {
  Activity,
  Category,
  Location,
  Order,
  OrderItem,
  ScheduleSlot,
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
  items?: Array<
    OrderItem & { sellable?: Sellable | null } & {
      scheduleSlot?: ScheduleSlot | null;
    }
  >;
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

export interface ActivityOrderAggregation {
  activityId: string;
  totalOrdersCount: number;
  totalRevenue: number;
  approvedOrdersCount: number;
  participantCount: number;
}

export interface ActivityParticipantSummary {
  id: string;
  name: string | null;
  avatar: string | null;
  email: string | null;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: Date | null;
}

export interface SoldQuantityBySellable {
  sellableId: string;
  soldQuantity: number;
}
