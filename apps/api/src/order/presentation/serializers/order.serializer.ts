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
  OrdersAdminUserDto,
} from '@/order/presentation/dtos/order-admin-response.dto';
import {
  DocumentType,
  GenderType,
  ProfileCompletionStatus,
} from '@prisma/client';
import {
  OrderWithItems,
  CreateOrderResponse,
  UpdateOrderResponse,
  OrganizerOrdersPaginatedResult,
} from '@/order/application/types/order.types';

type OrderItemWithRelations = NonNullable<OrderWithItems['items']>[number];
type OrderAdminItemWithRelations = OrderItemWithRelations & {
  scanner?: {
    id: string;
    name: string | null;
  } | null;
};
type OrderAdminRelations = OrderWithItems & {
  user?: {
    id: string;
    userId: string | null;
    name: string | null;
    firstName: string | null;
    lastName: string | null;
    avatar: string | null;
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
    user?: {
      email: string | null;
    } | null;
  } | null;
  activity?: {
    id: string;
    title: string;
    banner: string | null;
    locationName: string | null;
    startDate: Date | null;
    endDate: Date | null;
    category?: {
      name: string | null;
    } | null;
    location?: {
      address: string | null;
    } | null;
  } | null;
  ambassador?: {
    id: string;
    name: string | null;
  } | null;
  payments?: Array<{
    id: string;
    amount: number;
    platform: string;
    status: string;
    date: Date;
    createdAt: Date;
  }>;
};

function toAdminUserDto(
  userProfile: OrderAdminRelations['user'],
  fallbackUserId: string,
): OrdersAdminUserDto {
  return {
    id: userProfile?.id ?? fallbackUserId,
    userId: userProfile?.userId ?? '',
    name: userProfile?.name ?? null,
    avatar: userProfile?.avatar ?? null,
    email: userProfile?.user?.email ?? null,
    firstName: userProfile?.firstName ?? null,
    lastName: userProfile?.lastName ?? null,
    phone: userProfile?.phone ?? null,
    documentType: userProfile?.documentType ?? null,
    documentNumber: userProfile?.documentNumber ?? null,
    dni: userProfile?.dni ?? null,
    birthDate: userProfile?.birthDate ?? null,
    gender: userProfile?.gender ?? null,
    emergencyContactName: userProfile?.emergencyContactName ?? null,
    emergencyContactRelationship:
      userProfile?.emergencyContactRelationship ?? null,
    emergencyContactPhone: userProfile?.emergencyContactPhone ?? null,
    emergencyContactStatus: userProfile?.emergencyContactStatus ?? null,
    medicalCertificateStatus: userProfile?.medicalCertificateStatus ?? null,
    medicalCertificateUploadedAt:
      userProfile?.medicalCertificateUploadedAt ?? null,
  };
}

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
          bankTransferEnabled:
            order.activity.organizer?.organization?.bankTransferEnabled ??
            false,
          bankTransferInstructionsMarkdown:
            order.activity.organizer?.organization
              ?.bankTransferInstructionsMarkdown ?? null,
        }
      : undefined;

    return {
      id: order.id,
      userId: order.userId,
      subtotal: Number(order.subtotal),
      service: Number(order.service),
      total: Number(order.total),
      status: order.status,
      creditsUsed: Number(order.creditsUsed ?? 0),
      externalSubtotal: Number(order.externalSubtotal ?? order.subtotal),
      externalService: Number(order.externalService ?? order.service),
      externalTotal: Number(order.externalTotal ?? order.total),
      date: order.date,
      ambassadorId: order.ambassadorId || undefined,
      paymentUrl: order.paymentUrl || undefined,
      paymentMethod: order.paymentMethod,
      paymentAccountType: order.paymentAccountType,
      paymentAccountId: order.paymentAccountId,
      hasBankTransferReceipt: Boolean(order.bankTransferReceiptPath),
      bankTransferReceiptUploadedAt: order.bankTransferReceiptUploadedAt,
      bankTransferApprovedAt: order.bankTransferApprovedAt,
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
    const adminOrder = order as OrderAdminRelations;
    const userProfile = adminOrder.user;
    const activity = adminOrder.activity;
    const ambassador = adminOrder.ambassador;
    const payments = adminOrder.payments ?? [];

    return {
      id: order.id,
      externalReference: order.externalReference,
      status: order.status,
      paymentMethod: order.paymentMethod,
      date: order.date,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      subtotal: Number(order.subtotal),
      service: Number(order.service),
      total: Number(order.total),
      creditsUsed: Number(order.creditsUsed ?? 0),
      externalSubtotal: Number(order.externalSubtotal ?? order.subtotal),
      externalService: Number(order.externalService ?? order.service),
      externalTotal: Number(order.externalTotal ?? order.total),
      paymentAccountType: order.paymentAccountType,
      paymentAccountId: order.paymentAccountId ?? null,
      paymentUrl: order.paymentUrl ?? null,
      hasBankTransferReceipt: Boolean(order.bankTransferReceiptPath),
      bankTransferReceiptUploadedAt:
        order.bankTransferReceiptUploadedAt ?? null,
      bankTransferApprovedAt: order.bankTransferApprovedAt ?? null,
      user: toAdminUserDto(userProfile, order.userId),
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
      items: (order.items ?? []).map((item) => {
        const adminItem = item as OrderAdminItemWithRelations;
        return {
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
          scannedBy: adminItem.scanner
            ? {
                id: adminItem.scanner.id,
                name: adminItem.scanner.name ?? null,
              }
            : null,
          sellable: {
            id: item.sellable?.id ?? item.sellableId,
            name: item.sellable?.name ?? '',
            type: item.sellable?.type ?? null,
          },
        };
      }),
      payments: payments.map((payment) => ({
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
    const adminOrder = order as OrderAdminRelations;
    const userProfile = adminOrder.user;
    const activity = adminOrder.activity;

    return {
      id: order.id,
      externalReference: order.externalReference,
      status: order.status,
      paymentMethod: order.paymentMethod,
      date: order.date,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      subtotal: Number(order.subtotal),
      service: Number(order.service),
      total: Number(order.total),
      creditsUsed: Number(order.creditsUsed ?? 0),
      externalTotal: Number(order.externalTotal ?? order.total),
      itemsCount: order.items?.length ?? 0,
      user: toAdminUserDto(userProfile, order.userId),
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
