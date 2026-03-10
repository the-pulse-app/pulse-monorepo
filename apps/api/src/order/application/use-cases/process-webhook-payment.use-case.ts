import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { OrderStatus } from '@prisma/client';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';

export interface MercadoPagoPaymentData {
  id: string;
  status: string;
  status_detail: string;
  external_reference: string;
  payment_method_id: string;
  payment_type_id: string;
  transaction_amount: number;
  currency_id: string;
  date_created: string;
  date_approved: string | null;
  date_last_updated: string;
  metadata: {
    order?: {
      userId: string;
      activityId: string;
      ambassadorId?: string | null;
      subtotal: number;
      service: number;
      total: number;
    };
  };
}

export interface WebhookProcessResult {
  success: boolean;
  message: string;
  orderId?: string;
  orderStatus?: OrderStatus;
}

interface PaymentLookupHints {
  externalReference?: string;
  externalUserId?: string;
  organizationId?: string;
}

@Injectable()
export class ProcessWebhookPaymentUseCase {
  private readonly logger = new Logger(ProcessWebhookPaymentUseCase.name);

  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly configService: ConfigService,
    @Inject('AccountRepositoryInterface')
    private readonly accountRepository: AccountRepositoryInterface,
  ) {}

  async execute(
    paymentId: string,
    action: string,
    type: string,
    hints?: PaymentLookupHints,
  ): Promise<WebhookProcessResult> {
    this.logger.log(`Processing webhook for payment ${paymentId}`, {
      action,
      type,
      paymentId,
      externalReference: hints?.externalReference,
      externalUserId: hints?.externalUserId,
      organizationId: hints?.organizationId,
    });

    try {
      const hintedOrder = await this.findOrderFromHints(hints);
      const paymentData = await this.getPaymentData(paymentId, hints);

      if (!paymentData) {
        this.logger.warn(`Payment data not found for ID: ${paymentId}`);
        return {
          success: false,
          message: 'Payment data not found',
          orderId: hintedOrder?.id,
          orderStatus: hintedOrder?.status,
        };
      }

      // Map MercadoPago payment status to our OrderStatus
      const orderStatus = this.mapPaymentStatusToOrderStatus(
        paymentData.status,
      );

      if (!orderStatus) {
        this.logger.warn(`Unhandled payment status: ${paymentData.status}`);
        return {
          success: false,
          message: `Unhandled payment status: ${paymentData.status}`,
        };
      }

      // Find order by external reference or metadata
      const order =
        (await this.findOrderByReference(paymentData)) ?? hintedOrder;

      if (!order) {
        this.logger.warn(`Order not found for payment ${paymentId}`);
        return {
          success: false,
          message: 'Order not found',
        };
      }

      // Update order status if it has changed
      if (
        order.status !== orderStatus ||
        order.mercadoPagoPaymentId !== paymentData.id
      ) {
        await this.orderRepository.update(order.id, {
          status: orderStatus,
          mercadoPagoPaymentId: paymentData.id,
          reimbursedAt:
            orderStatus === OrderStatus.reimbursed
              ? (order.reimbursedAt ?? new Date())
              : order.reimbursedAt,
        });

        this.logger.log(`Order ${order.id} status updated to ${orderStatus}`, {
          orderId: order.id,
          previousStatus: order.status,
          newStatus: orderStatus,
          paymentId,
        });
      }

      return {
        success: true,
        message: 'Payment status processed successfully',
        orderId: order.id,
        orderStatus,
      };
    } catch (error) {
      this.logger.error(
        `Error processing webhook for payment ${paymentId}`,
        error,
      );
      return {
        success: false,
        message: `Error processing payment: ${error.message}`,
      };
    }
  }

  private mapPaymentStatusToOrderStatus(
    paymentStatus: string,
  ): OrderStatus | null {
    switch (paymentStatus) {
      case 'approved':
      case 'authorized':
        return OrderStatus.approved;
      case 'pending':
      case 'in_process':
      case 'in_mediation':
        return OrderStatus.pending;
      case 'rejected':
      case 'cancelled':
        return OrderStatus.rejected;
      case 'refunded':
      case 'charged_back':
        return OrderStatus.reimbursed;
      default:
        return null;
    }
  }

  private async getPaymentData(
    paymentId: string,
    hints?: PaymentLookupHints,
  ): Promise<MercadoPagoPaymentData | null> {
    try {
      const accessToken = await this.resolveAccessToken(hints);
      const client = new MercadoPagoConfig({ accessToken });
      const paymentClient = new Payment(client);

      const payment = await paymentClient.get({ id: paymentId });

      if (!payment) {
        this.logger.warn(`MercadoPago payment not found for ID: ${paymentId}`);
        return null;
      }

      return {
        id: payment.id?.toString() ?? paymentId,
        status: payment.status ?? '',
        status_detail: payment.status_detail ?? '',
        external_reference: payment.external_reference ?? '',
        payment_method_id:
          payment.payment_method_id ?? payment.payment_method?.id ?? '',
        payment_type_id: payment.payment_type_id ?? '',
        transaction_amount: Number(payment.transaction_amount ?? 0),
        currency_id: payment.currency_id ?? '',
        date_created: payment.date_created ?? '',
        date_approved: payment.date_approved ?? null,
        date_last_updated: payment.date_last_updated ?? '',
        metadata:
          (payment.metadata as MercadoPagoPaymentData['metadata']) ?? {},
      };
    } catch (error) {
      this.logger.error(
        `Error fetching MercadoPago payment ${paymentId}`,
        error,
      );
      return null;
    }
  }

  private async resolveAccessToken(
    hints?: PaymentLookupHints,
  ): Promise<string> {
    const platformToken =
      this.configService.getOrThrow<string>('MERCADOPAGO_TOKEN');

    if (hints?.externalUserId) {
      const organizerAccount =
        await this.accountRepository.findByExternalUserId(hints.externalUserId);
      if (organizerAccount?.accessToken) {
        this.logger.debug(
          'Using MercadoPago organizer token from webhook user',
          {
            externalUserId: hints.externalUserId,
            accountId: organizerAccount.id,
          },
        );
        return organizerAccount.accessToken;
      }
    }

    if (hints?.organizationId) {
      const organizerAccount =
        await this.accountRepository.findByOrganizationId(hints.organizationId);
      if (organizerAccount?.accessToken) {
        this.logger.debug(
          'Using MercadoPago organizer token from return organization',
          {
            organizationId: hints.organizationId,
            accountId: organizerAccount.id,
          },
        );
        return organizerAccount.accessToken;
      }
    }

    if (hints?.externalReference) {
      const order = await this.orderRepository.findByExternalReference(
        hints.externalReference,
      );

      if (order?.paymentAccountType === 'linked' && order.paymentAccountId) {
        const organizerAccount = await this.accountRepository.findById(
          order.paymentAccountId,
        );
        if (organizerAccount?.accessToken) {
          this.logger.debug(
            'Using MercadoPago organizer token from order payment account',
            {
              externalReference: hints.externalReference,
              orderId: order.id,
              accountId: organizerAccount.id,
            },
          );
          return organizerAccount.accessToken;
        }
      }
    }

    return platformToken;
  }

  private async findOrderByReference(paymentData: MercadoPagoPaymentData) {
    // Try to find order by external reference first
    if (paymentData.external_reference) {
      try {
        const order = await this.orderRepository.findByExternalReference(
          paymentData.external_reference,
        );
        if (order) return order;
      } catch {
        // Continue to metadata search
      }
    }

    // If not found by external reference, try to find by metadata
    if (paymentData.metadata?.order) {
      const { userId, activityId, total } = paymentData.metadata.order;
      const orders = await this.orderRepository.findByUserId(userId);

      // Find order that matches activity and total
      const matchingOrder = orders.find(
        (order) =>
          order.activityId === activityId &&
          Math.abs(order.total - total) < 0.01, // Allow for small floating point differences
      );

      return matchingOrder || null;
    }

    return null;
  }

  private async findOrderFromHints(hints?: PaymentLookupHints) {
    if (!hints?.externalReference) {
      return null;
    }

    try {
      return await this.orderRepository.findByExternalReference(
        hints.externalReference,
      );
    } catch {
      return null;
    }
  }
}
