import {
  Activity,
  Category,
  DocumentType,
  GenderType,
  Location,
  Order,
  OrderItem,
  OrderStatus,
  ProfileCompletionStatus,
  ScheduleSlot,
  Sellable,
  UserProfile,
  Organization,
  Prisma,
} from '@prisma/client';
import { OrderItemDto } from '@/order/presentation/dtos/create-order.dto';

export interface OrderFinancialBreakdown {
  creditsUsed?: number;
  externalSubtotal?: number;
  externalService?: number;
  externalTotal?: number;
}

export type OrderWritePayload = Partial<Order> & OrderFinancialBreakdown;
export type OrderRecord = Order & OrderFinancialBreakdown;

export interface CreateOrderResponse {
  message: string;
  order: OrderRecord;
}

export interface UpdateOrderResponse {
  message: string;
  order: OrderRecord;
}

export interface OrderWithItems extends OrderRecord {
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
  organizerId?: string;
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
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  documentType: DocumentType | null;
  documentNumber: string | null;
  dni: string | null;
  birthDate: Date | null;
  gender: GenderType | null;
  emergencyContactName: string | null;
  emergencyContactRelationship: string | null;
  emergencyContactPhone: string | null;
  emergencyContactStatus: ProfileCompletionStatus | null;
  medicalCertificateStatus: ProfileCompletionStatus | null;
  medicalCertificateUploadedAt: Date | null;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: Date | null;
}

export interface SoldQuantityBySellable {
  sellableId: string;
  soldQuantity: number;
}

export interface OrderRedemptionEntryInput {
  ledgerId: string;
  companyId?: string | null;
  profileId?: string | null;
  amount: number;
  metadata?: Record<string, unknown> | null;
}

export interface SaveOrderWithItemsParams {
  order: OrderWritePayload;
  items: OrderItemDto[];
  redemptionEntry?: OrderRedemptionEntryInput;
}

export type OrderItemScheduleAssignmentItem = Prisma.OrderItemGetPayload<{
  include: {
    order: {
      select: {
        userId: true;
        status: true;
      };
    };
    sellable: {
      select: {
        type: true;
      };
    };
  };
}>;

export type OrderItemScheduleAssignmentSlot = Prisma.ScheduleSlotGetPayload<{
  include: {
    schedule: {
      select: {
        activityId: true;
      };
    };
  };
}>;

export interface OrderItemScheduleAssignmentContext {
  orderItem: OrderItemScheduleAssignmentItem | null;
  scheduleSlot: OrderItemScheduleAssignmentSlot | null;
}

export type AssignOrderItemScheduleResult =
  | {
      status: 'ok';
      item: Prisma.OrderItemGetPayload<{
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
    }
  | { status: 'insufficient_capacity' }
  | { status: 'update_failed' };
