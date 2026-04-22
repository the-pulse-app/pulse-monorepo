import { Injectable, Logger } from '@nestjs/common';

import {
  ActivityRepositoryInterface,
  ActivityWithRelations,
} from '@/activity/domain/interfaces/activity.repository-interface';
import { EmailUrlService } from '@/email/application/services/email-url.service';
import { EmailServiceInterface } from '@/email/domain/interfaces/email-service.interface';
import {
  ActivityOrderAggregation,
  OrderWithItems,
} from '@/order/application/types/order.types';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

type OrderWithRecipients = OrderWithItems & {
  user?: {
    id: string;
    userId: string;
    name: string | null;
    avatar: string | null;
    user?: {
      email: string | null;
    } | null;
  } | null;
};

type ProfileWithUser = {
  id: string;
  userId: string | null;
  name: string | null;
  user?: {
    email?: string | null;
  } | null;
};

@Injectable()
export class OrderApprovedEmailService {
  private readonly logger = new Logger(OrderApprovedEmailService.name);

  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly activityRepository: ActivityRepositoryInterface,
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly emailService: EmailServiceInterface,
    private readonly emailUrlService: EmailUrlService,
  ) {}

  async sendApprovedOrderEmails(orderId: string): Promise<void> {
    try {
      const order = (await this.orderRepository.findById(
        orderId,
      )) as OrderWithRecipients | null;

      if (!order || order.status !== 'approved') {
        return;
      }

      const activity = await this.activityRepository.findById(order.activityId);

      if (!activity) {
        this.logger.warn(
          `No enviamos emails de orden aprobada para ${orderId} porque falta la actividad.`,
        );
        return;
      }

      const [aggregation] =
        await this.orderRepository.getAggregationsForActivities([activity.id]);

      const results = await Promise.allSettled([
        this.sendPurchaseConfirmation(order, activity),
        this.sendOrganizerSaleNotification(order, activity, aggregation),
      ]);

      results.forEach((result, index) => {
        if (result.status !== 'rejected') {
          return;
        }

        this.logEmailFailure({
          emailType:
            index === 0
              ? 'purchase-confirmation'
              : 'organizer-sale-notification',
          orderId: order.id,
          activityId: activity.id,
          error: result.reason,
        });
      });
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          event: 'order_approved_email_dispatch_failed',
          orderId,
          error: resolveErrorMessage(error),
        }),
      );
    }
  }

  private async sendPurchaseConfirmation(
    order: OrderWithRecipients,
    activity: ActivityWithRelations,
  ): Promise<void> {
    const buyerEmail = order.user?.user?.email ?? null;

    if (!buyerEmail) {
      return;
    }

    const startDate = resolveActivityStartDate(activity);
    const endDate = resolveActivityEndDate(activity);
    const participantCount =
      order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

    await this.emailService.sendTemplate('purchase-confirmation', {
      to: buyerEmail,
      subject: `Compra confirmada: ${activity.title}`,
      data: {
        activity: {
          bannerUrl:
            activity.banner ??
            activity.images[0] ??
            'https://landing.thepulseapp.com.ar/logo.svg',
          title: activity.title,
          date: buildShortDateLabel(startDate, activity.locationName),
          formattedDate: formatLongDate(startDate),
          locationName:
            activity.locationName ??
            activity.location?.name ??
            'Ubicacion a confirmar',
          timeRange: buildTimeRange(startDate, endDate),
        },
        order: {
          externalReference: order.externalReference ?? order.id,
          items:
            order.items?.map((item) => ({
              sellable: {
                name: item.sellable?.name ?? 'Entrada',
              },
              quantity: formatInteger(item.quantity),
              totalPrice: formatInteger(Number(item.totalPrice)),
            })) ?? [],
          subtotal: formatInteger(Number(order.subtotal)),
          service: formatInteger(Number(order.service)),
          total: formatInteger(Number(order.total)),
          paymentMethod: humanizePaymentMethod(order.paymentMethod),
          totalParticipants: formatInteger(participantCount),
          pluralSuffix: participantCount === 1 ? '' : 's',
        },
        dashboardOrderUrl: this.emailUrlService.buildOrderUrl(order.id),
        unsubscribeUrl: this.emailUrlService.getUnsubscribeUrl(),
      },
      metadata: {
        orderId: order.id,
        activityId: activity.id,
        userId: order.userId,
      },
    });
  }

  private async sendOrganizerSaleNotification(
    order: OrderWithRecipients,
    activity: ActivityWithRelations,
    aggregation?: ActivityOrderAggregation,
  ): Promise<void> {
    const organizerProfile = (await this.profileRepository.findById(
      activity.organizerId,
    )) as ProfileWithUser | null;
    const organizerEmail = organizerProfile?.user?.email ?? null;

    if (!organizerEmail) {
      this.logger.warn(
        `No enviamos organizer-sale-notification para ${order.id} porque falta el email del organizador.`,
      );
      return;
    }

    const soldCount = await this.calculateSoldCount(activity);
    const remainingSlots = calculateRemainingSlots(activity);
    const buyerName = order.user?.name ?? order.user?.user?.email ?? 'Cliente';

    await this.emailService.sendTemplate('organizer-sale-notification', {
      to: organizerEmail,
      subject: `Nueva venta en ${activity.title}`,
      scenarioId: 'approved',
      data: {
        activity: {
          title: activity.title,
          soldCount: formatInteger(soldCount),
          remainingSlots: formatInteger(remainingSlots),
          totalRevenue: formatInteger(aggregation?.totalRevenue ?? 0),
        },
        buyer: {
          initial: resolveInitial(buyerName),
          name: buyerName,
          email: order.user?.user?.email ?? '',
        },
        order: {
          isApproved: true,
          items:
            order.items?.map((item) => ({
              sellable: {
                name: item.sellable?.name ?? 'Entrada',
              },
              quantity: formatInteger(item.quantity),
              totalPrice: formatInteger(Number(item.totalPrice)),
            })) ?? [],
          total: formatInteger(Number(order.total)),
          paymentMethod: humanizePaymentMethod(order.paymentMethod),
        },
        orderDetailUrl: this.emailUrlService.buildDashboardOrderUrl(order.id),
        unsubscribeUrl: this.emailUrlService.getUnsubscribeUrl(),
      },
      metadata: {
        orderId: order.id,
        activityId: activity.id,
        organizerProfileId: activity.organizerId,
      },
    });
  }

  private async calculateSoldCount(
    activity: ActivityWithRelations,
  ): Promise<number> {
    if (activity.schedules.length > 0) {
      return activity.schedules.reduce((sum, schedule) => {
        const scheduleSold = schedule.scheduleSlots.reduce((slotSum, slot) => {
          if (!slot.isActive) {
            return slotSum;
          }

          return slotSum + (slot.maxOccupancy - slot.availableOccupancy);
        }, 0);

        return sum + scheduleSold;
      }, 0);
    }

    const accessSellables = activity.sellables.filter(
      (sellable) => sellable.visible && sellable.type === 'access',
    );

    if (accessSellables.length === 0) {
      return 0;
    }

    const soldQuantities =
      await this.orderRepository.getSoldQuantitiesBySellableIds(
        accessSellables.map((sellable) => sellable.id),
      );

    return soldQuantities.reduce((sum, item) => sum + item.soldQuantity, 0);
  }

  private logEmailFailure(params: {
    emailType: 'purchase-confirmation' | 'organizer-sale-notification';
    orderId: string;
    activityId: string;
    error: unknown;
  }): void {
    this.logger.error(
      JSON.stringify({
        event: 'order_email_send_failed',
        emailType: params.emailType,
        orderId: params.orderId,
        activityId: params.activityId,
        error: resolveErrorMessage(params.error),
      }),
    );
  }
}

function resolveActivityStartDate(activity: ActivityWithRelations): Date {
  const nextSlot = activity.schedules
    .flatMap((schedule) => schedule.scheduleSlots)
    .filter((slot) => slot.isActive)
    .sort(
      (left, right) => left.startDate.getTime() - right.startDate.getTime(),
    )[0];

  return nextSlot?.startDate ?? activity.startDate;
}

function resolveActivityEndDate(activity: ActivityWithRelations): Date {
  const matchingSlot = activity.schedules
    .flatMap((schedule) => schedule.scheduleSlots)
    .filter((slot) => slot.isActive)
    .sort(
      (left, right) => left.startDate.getTime() - right.startDate.getTime(),
    )[0];

  return matchingSlot?.endDate ?? activity.endDate;
}

function buildShortDateLabel(date: Date, locationName: string | null): string {
  const dateLabel = new Intl.DateTimeFormat('es-AR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(date);

  return locationName ? `${dateLabel} · ${locationName}` : dateLabel;
}

function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

function buildTimeRange(startDate: Date, endDate: Date): string {
  const formatter = new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return `${formatter.format(startDate)} a ${formatter.format(endDate)}`;
}

function humanizePaymentMethod(value: string): string {
  switch (value) {
    case 'bank_transfer':
      return 'Transferencia bancaria';
    case 'mercadopago':
      return 'Mercado Pago';
    default:
      return value;
  }
}

function formatInteger(value: number): string {
  return new Intl.NumberFormat('es-AR').format(value);
}

function resolveInitial(value: string): string {
  const trimmed = value.trim();
  return trimmed ? trimmed[0].toUpperCase() : 'P';
}

function calculateRemainingSlots(activity: ActivityWithRelations): number {
  if (activity.schedules.length > 0) {
    return activity.schedules.reduce((sum, schedule) => {
      const scheduleAvailable = schedule.scheduleSlots.reduce(
        (slotSum, slot) =>
          slot.isActive ? slotSum + slot.availableOccupancy : slotSum,
        0,
      );

      return sum + scheduleAvailable;
    }, 0);
  }

  return activity.sellables
    .filter((sellable) => sellable.visible && sellable.type === 'access')
    .reduce((sum, sellable) => sum + sellable.availableAmount, 0);
}

function resolveErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
