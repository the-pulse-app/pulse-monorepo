import {
  Activity,
  Category,
  Location,
  Order,
  OrderItem,
  OrderStatus,
  ScheduleSlot,
  Sellable,
  UserProfile,
  Organization,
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
    organizer?:
      | (UserProfile & {
          organization?: Organization | null;
        })
      | null;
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

export type OrderListSortBy = 'createdAt' | 'date' | 'total';
export type OrderListSortDir = 'asc' | 'desc';

export interface FindOrganizerOrdersFilters {
  organizerId?: string | null;
  page?: number;
  limit?: number;
  status?: OrderStatus[];
  search?: string;
  activityId?: string;
  startDate?: Date;
  endDate?: Date;
  sortBy?: OrderListSortBy;
  sortDir?: OrderListSortDir;
}

export interface OrganizerOrdersSummary {
  totalOrders: number;
  approvedCount: number;
  pendingCount: number;
  cancelledCount: number;
  rejectedCount: number;
  reimbursedCount: number;
  totalRevenueApprovedCents: number;
}

export interface OrganizerOrdersPaginatedResult {
  rows: OrderWithItems[];
  total: number;
  page: number;
  limit: number;
  summary: OrganizerOrdersSummary;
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
