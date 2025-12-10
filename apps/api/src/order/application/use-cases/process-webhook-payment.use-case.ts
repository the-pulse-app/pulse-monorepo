import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { OrderStatus } from '@prisma/client';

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

@Injectable()
export class ProcessWebhookPaymentUseCase {
  private readonly logger = new Logger(ProcessWebhookPaymentUseCase.name);

  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly configService: ConfigService,
  ) {}

  async execute(
    paymentId: string,
    action: string,
    type: string,
  ): Promise<WebhookProcessResult> {
    this.logger.log(`Processing webhook for payment ${paymentId}`, {
      action,
      type,
      paymentId,
    });

    try {
      // For now, we'll implement a simple status mapping
      // In a full implementation, you would fetch payment details from MercadoPago API
      const paymentData = await this.getPaymentData(paymentId);

      if (!paymentData) {
        this.logger.warn(`Payment data not found for ID: ${paymentId}`);
        return {
          success: false,
          message: 'Payment data not found',
        };
      }

      // Map MercadoPago payment status to our OrderStatus
      const orderStatus = this.mapPaymentStatusToOrderStatus(paymentData.status);

      if (!orderStatus) {
        this.logger.warn(`Unhandled payment status: ${paymentData.status}`);
        return {
          success: false,
          message: `Unhandled payment status: ${paymentData.status}`,
        };
      }

      // Find order by external reference or metadata
      const order = await this.findOrderByReference(paymentData);

      if (!order) {
        this.logger.warn(`Order not found for payment ${paymentId}`);
        return {
          success: false,
          message: 'Order not found',
        };
      }

      // Update order status if it has changed
      if (order.status !== orderStatus) {
        await this.orderRepository.update(order.id, { status: orderStatus });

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
      this.logger.error(`Error processing webhook for payment ${paymentId}`, error);
      return {
        success: false,
        message: `Error processing payment: ${error.message}`,
      };
    }
  }

  private mapPaymentStatusToOrderStatus(paymentStatus: string): OrderStatus | null {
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
        return OrderStatus.cancelled;
      default:
        return null;
    }
  }

  private async getPaymentData(paymentId: string): Promise<MercadoPagoPaymentData | null> {
    // TODO: Implement actual MercadoPago API call to get payment details
    // For now, return null to simulate payment not found
    // This would use the MercadoPago SDK to fetch payment details:
    //
    // const accessToken = this.configService.get<string>('MERCADOPAGO_TOKEN');
    // const client = new MercadoPagoConfig({ accessToken });
    // const payment = new Payment(client);
    // const paymentData = await payment.get({ id: paymentId });
    // return paymentData;

    this.logger.debug(`Would fetch payment data from MercadoPago API for ID: ${paymentId}`);
    return null;
  }

  private async findOrderByReference(paymentData: MercadoPagoPaymentData) {
    // Try to find order by external reference first
    if (paymentData.external_reference) {
      // Assuming external_reference contains order ID or can be used to find order
      try {
        const order = await this.orderRepository.findById(paymentData.external_reference);
        if (order) return order;
      } catch (error) {
        // Continue to metadata search
      }
    }

    // If not found by external reference, try to find by metadata
    if (paymentData.metadata?.order) {
      const { userId, activityId, total } = paymentData.metadata.order;
      const orders = await this.orderRepository.findByUserId(userId);

      // Find order that matches activity and total
      const matchingOrder = orders.find(
        order =>
          order.activityId === activityId &&
          Math.abs(order.total - total) < 0.01 // Allow for small floating point differences
      );

      return matchingOrder || null;
    }

    return null;
  }
}