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
  OrdersAdminListResponseDto,
  OrdersAdminDetailResponseDto,
  OrdersAdminRowDto,
} from '@/order/presentation/dtos/order-admin-response.dto';
import {
  OrderWithItems,
  CreateOrderResponse,
  UpdateOrderResponse,
  OrganizerOrdersPaginatedResult,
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

  static toAdminPaginatedListResponseDto(
    paginated: OrganizerOrdersPaginatedResult,
  ): OrdersAdminListResponseDto {
    return {
      data: paginated.rows.map((order) => this.toAdminRowDto(order)),
      meta: {
        page: paginated.page,
        limit: paginated.limit,
        total: paginated.total,
        totalPages: Math.ceil(paginated.total / paginated.limit) || 1,
      },
      summary: paginated.summary,
    };
  }

  static toAdminDetailResponseDto(
    order: OrderWithItems,
  ): OrdersAdminDetailResponseDto {
    const userProfile = (order as any).user;
    const activity = (order as any).activity;
    const ambassador = (order as any).ambassador;
    const payments = (order as any).payments ?? [];

    return {
      id: order.id,
      externalReference: order.externalReference,
      status: order.status,
      date: order.date,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      subtotal: Number(order.subtotal),
      service: Number(order.service),
      total: Number(order.total),
      paymentAccountType: order.paymentAccountType,
      paymentAccountId: order.paymentAccountId ?? null,
      paymentUrl: order.paymentUrl ?? null,
      user: {
        id: userProfile?.id ?? order.userId,
        userId: userProfile?.userId ?? '',
        name: userProfile?.name ?? null,
        avatar: userProfile?.avatar ?? null,
        email: userProfile?.user?.email ?? null,
      },
      activity: {
        id: activity?.id ?? order.activityId,
        title: activity?.title ?? '',
        banner: activity?.banner ?? null,
        categoryName: activity?.category?.name ?? null,
        locationName: activity?.locationName ?? null,
        locationAddress: activity?.location?.address ?? null,
        startDate: activity?.startDate ?? null,
        endDate: activity?.endDate ?? null,
      },
      ambassador: ambassador
        ? {
            id: ambassador.id,
            name: ambassador.name ?? null,
          }
        : null,
      items: (order.items ?? []).map((item: any) => ({
        id: item.id,
        sellableId: item.sellableId,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        totalPrice: Number(item.totalPrice),
        scannedAt: item.scannedAt ?? null,
        scheduleSlot: item.scheduleSlot
          ? {
              id: item.scheduleSlot.id,
              startDate: item.scheduleSlot.startDate,
              endDate: item.scheduleSlot.endDate,
            }
          : null,
        scannedBy: item.scanner
          ? {
              id: item.scanner.id,
              name: item.scanner.name ?? null,
            }
          : null,
        sellable: {
          id: item.sellable?.id ?? item.sellableId,
          name: item.sellable?.name ?? '',
          type: item.sellable?.type ?? null,
        },
      })),
      payments: payments.map((payment: any) => ({
        id: payment.id,
        amount: Number(payment.amount),
        platform: payment.platform,
        status: payment.status,
        date: payment.date,
        createdAt: payment.createdAt,
      })),
    };
  }

  private static toAdminRowDto(order: OrderWithItems): OrdersAdminRowDto {
    const userProfile = (order as any).user;
    const activity = (order as any).activity;

    return {
      id: order.id,
      externalReference: order.externalReference,
      status: order.status,
      date: order.date,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      subtotal: Number(order.subtotal),
      service: Number(order.service),
      total: Number(order.total),
      itemsCount: order.items?.length ?? 0,
      user: {
        id: userProfile?.id ?? order.userId,
        userId: userProfile?.userId ?? '',
        name: userProfile?.name ?? null,
        avatar: userProfile?.avatar ?? null,
        email: userProfile?.user?.email ?? null,
      },
      activity: {
        id: activity?.id ?? order.activityId,
        title: activity?.title ?? '',
        banner: activity?.banner ?? null,
        categoryName: activity?.category?.name ?? null,
        locationName: activity?.locationName ?? null,
        locationAddress: activity?.location?.address ?? null,
        startDate: activity?.startDate ?? null,
        endDate: activity?.endDate ?? null,
      },
    };
  }
}
