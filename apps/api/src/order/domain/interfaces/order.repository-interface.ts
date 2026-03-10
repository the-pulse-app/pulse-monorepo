import { Order, OrderItem, Prisma } from '@prisma/client';
import {
  OrderWithItems,
  FindOrdersOptions,
  ActivityOrderAggregation,
  ActivityParticipantSummary,
  SoldQuantityBySellable,
  FindOrganizerOrdersFilters,
  OrganizerOrdersPaginatedResult,
} from '@/order/application/types/order.types';
import { OrderItemDto } from '@/order/presentation/dtos/create-order.dto';

export abstract class OrderRepositoryInterface {
  abstract save(order: Partial<Order>): Promise<Order>;
  abstract saveWithItems(
    order: Partial<Order>,
    items: OrderItemDto[],
  ): Promise<OrderWithItems>;
  abstract findById(id: string): Promise<OrderWithItems | null>;
  abstract findByIdForOrganizer(
    orderId: string,
    organizerId: string,
  ): Promise<OrderWithItems | null>;
  abstract findByIdForAdmin(orderId: string): Promise<OrderWithItems | null>;
  abstract findAll(options?: FindOrdersOptions): Promise<OrderWithItems[]>;
  abstract findByOrganizerPaginated(
    filters: FindOrganizerOrdersFilters,
  ): Promise<OrganizerOrdersPaginatedResult>;
  abstract findByUserId(userId: string): Promise<OrderWithItems[]>;
  abstract findByUserIdAndActivityId(
    userId: string,
    activityId: string,
  ): Promise<OrderWithItems[]>;
  abstract hasApprovedClaimableFreeOrderByUserAndActivity(
    userId: string,
    activityId: string,
  ): Promise<boolean>;
  abstract findActivitiesByUserId(userId: string): Promise<OrderWithItems[]>;
  abstract findUpcomingActivitiesByUserId(
    userId: string,
  ): Promise<OrderWithItems[]>;
  abstract findPastActivitiesByUserId(
    userId: string,
  ): Promise<OrderWithItems[]>;
  abstract update(id: string, order: Partial<Order>): Promise<Order>;
  abstract delete(id: string): Promise<void>;
  abstract addOrderItem(orderItem: Partial<OrderItem>): Promise<OrderItem>;
  abstract removeOrderItem(id: string): Promise<void>;
  abstract updateOrderItem(
    id: string,
    orderItem: Partial<OrderItem>,
  ): Promise<OrderItem>;
  abstract findOrderItems(orderId: string): Promise<OrderItem[]>;
  abstract findOrderItemById(id: string): Promise<OrderItem | null>;
  abstract findOrderItemTransferLogs(orderItemId: string): Promise<
    Array<{
      id: string;
      fromUserId: string;
      toUserId: string;
      createdAt: Date;
    }>
  >;
  abstract transferOrderItemOwnership(params: {
    orderItemId: string;
    requesterUserId: string;
    recipientUserId: string;
  }): Promise<
    | { status: 'ok'; transferredAt: Date }
    | { status: 'not_found' }
    | { status: 'not_owner' }
    | { status: 'scanned' }
    | { status: 'update_failed' }
  >;
  abstract findOrderItemsByUserId(userId: string): Promise<
    Prisma.OrderItemGetPayload<{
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
    }>[]
  >;
  abstract findOrderItemsByUserIdAndActivityId(
    userId: string,
    activityId: string,
  ): Promise<
    Prisma.OrderItemGetPayload<{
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
    }>[]
  >;
  abstract markOrderItemAsScanned(
    orderItemId: string,
    scannerId: string,
  ): Promise<OrderItem>;
  abstract findByExternalReference(
    externalReference: string,
  ): Promise<OrderWithItems | null>;

  abstract findActivityParticipants(
    activityId: string,
  ): Promise<ActivityParticipantSummary[]>;
  abstract getAggregationsForActivities(
    activityIds: string[],
  ): Promise<ActivityOrderAggregation[]>;
  abstract getSoldQuantitiesBySellableIds(
    sellableIds: string[],
  ): Promise<SoldQuantityBySellable[]>;

  abstract getApprovedRevenueTotalCents(params: {
    organizerId?: string | null;
  }): Promise<number>;

  abstract countDistinctApprovedParticipants(params: {
    organizerId?: string | null;
  }): Promise<number>;
}
