import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus, PaymentAccountType } from '@prisma/client';
import { MercadoPagoConfig, PaymentRefund } from 'mercadopago';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';

interface ReimburseOrderParams {
  orderId: string;
  organizerId?: string | null;
  isGlobalAdmin?: boolean;
  keepServiceCharge?: boolean;
}

@Injectable()
export class ReimburseOrderUseCase {
  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly orderDomainService: OrderDomainService,
    private readonly configService: ConfigService,
    @Inject('AccountRepositoryInterface')
    private readonly accountRepository: AccountRepositoryInterface,
  ) {}

  async execute({
    orderId,
    organizerId,
    isGlobalAdmin = false,
    keepServiceCharge = false,
  }: ReimburseOrderParams) {
    const order = await this.findAccessibleOrder({
      orderId,
      organizerId,
      isGlobalAdmin,
    });

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    const validation =
      this.orderDomainService.validateOrderReimbursement(order);
    if (!validation.canUpdate) {
      if (validation.reason?.includes('payment id is missing')) {
        throw new ConflictException(validation.reason);
      }

      throw new BadRequestException(validation.reason);
    }

    if (!order.mercadoPagoPaymentId) {
      throw new ConflictException(
        'This order cannot be reimbursed yet because its Mercado Pago payment id is missing',
      );
    }

    const accessToken = await this.resolveAccessToken(
      order.paymentAccountType,
      order.paymentAccountId,
    );
    const reimbursedAmount = keepServiceCharge ? order.subtotal : order.total;
    const reimbursedServiceAmount = keepServiceCharge ? order.service : 0;

    try {
      const client = new MercadoPagoConfig({ accessToken });
      const refundClient = new PaymentRefund(client);

      await refundClient.create({
        payment_id: order.mercadoPagoPaymentId,
        body: {
          amount: reimbursedAmount,
        },
      });
    } catch (error) {
      const message = this.extractProviderMessage(error);

      if (this.looksLikeInsufficientFunds(message)) {
        throw new UnprocessableEntityException(
          'Refund could not be completed because the required funds are not available in the Mercado Pago account that received the payment',
        );
      }

      throw new BadRequestException(
        message || 'Unable to reimburse this Mercado Pago order',
      );
    }

    return this.orderRepository.update(order.id, {
      status: OrderStatus.reimbursed,
      reimbursedAt: new Date(),
      reimbursedAmount,
      reimbursedServiceAmount,
    });
  }

  private findAccessibleOrder(params: {
    orderId: string;
    organizerId?: string | null;
    isGlobalAdmin?: boolean;
  }) {
    if (params.isGlobalAdmin) {
      return this.orderRepository.findByIdForAdmin(params.orderId);
    }

    if (!params.organizerId) {
      return Promise.resolve(null);
    }

    return this.orderRepository.findByIdForOrganizer(
      params.orderId,
      params.organizerId,
    );
  }

  private async resolveAccessToken(
    paymentAccountType: PaymentAccountType,
    paymentAccountId: string | null,
  ): Promise<string> {
    if (paymentAccountType === PaymentAccountType.platform) {
      return this.configService.getOrThrow<string>('MERCADOPAGO_TOKEN');
    }

    if (!paymentAccountId) {
      throw new ConflictException(
        'This order cannot be reimbursed because the connected Mercado Pago account is missing',
      );
    }

    const account = await this.accountRepository.findById(paymentAccountId);

    if (!account?.accessToken) {
      throw new ConflictException(
        'This order cannot be reimbursed because the connected Mercado Pago account is unavailable',
      );
    }

    return account.accessToken;
  }

  private extractProviderMessage(error: unknown): string | null {
    if (typeof error === 'string') {
      return error;
    }

    if (error && typeof error === 'object') {
      const candidate = error as {
        message?: string;
        cause?: {
          message?: string;
          response?: { data?: { message?: string } };
        };
      };

      return (
        candidate.cause?.response?.data?.message ??
        candidate.cause?.message ??
        candidate.message ??
        null
      );
    }

    return null;
  }

  private looksLikeInsufficientFunds(message: string | null): boolean {
    if (!message) return false;

    const normalized = message.toLowerCase();
    return (
      normalized.includes('insufficient') ||
      normalized.includes('fondos') ||
      normalized.includes('saldo') ||
      normalized.includes('available amount')
    );
  }
}
