import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentAccountType, PaymentMethod } from '@prisma/client';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import type { PaymentSearchResult } from 'mercadopago/dist/clients/payment/search/types';
import type { AccountWithRelations } from '@/accounts/domain/interfaces/account.repository-interface';
import type { OrderWithItems } from '@/order/application/types/order.types';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import {
  MercadoPagoPaymentAttemptAdminResponseDto,
  MercadoPagoPaymentsAdminResponseDto,
} from '@/order/presentation/dtos/mercadopago-payments-response.dto';

type OrderWithPaymentAccount = OrderWithItems & {
  paymentAccount?: AccountWithRelations | null;
};

@Injectable()
export class GetMercadoPagoPaymentsUseCase {
  constructor(
    private readonly configService: ConfigService,
    private readonly orderRepository: OrderRepositoryInterface,
    @Inject('AccountRepositoryInterface')
    private readonly accountRepository: {
      findById(accountId: string): Promise<AccountWithRelations | null>;
    },
  ) {}

  async execute(orderId: string): Promise<MercadoPagoPaymentsAdminResponseDto> {
    const order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw new NotFoundException('No encontramos la orden');
    }

    return this.searchPayments(order);
  }

  async executeForOrganizer(
    orderId: string,
    organizerId: string,
  ): Promise<MercadoPagoPaymentsAdminResponseDto> {
    const order = await this.orderRepository.findByIdForOrganizer(
      orderId,
      organizerId,
    );

    if (!order) {
      throw new NotFoundException('No encontramos la orden');
    }

    return this.searchPayments(order);
  }

  private async searchPayments(
    order: OrderWithItems,
  ): Promise<MercadoPagoPaymentsAdminResponseDto> {
    if (order.paymentMethod !== PaymentMethod.mercadopago) {
      throw new BadRequestException(
        'Esta orden no fue creada con Mercado Pago',
      );
    }

    if (!order.externalReference) {
      throw new BadRequestException(
        'La orden no tiene referencia externa para buscar pagos',
      );
    }

    const { accessToken, paymentAccountId, paymentAccountType } =
      await this.resolveAccessToken(order);

    const paymentClient = new Payment(new MercadoPagoConfig({ accessToken }));
    const paymentSearch = await paymentClient.search({
      options: {
        external_reference: order.externalReference,
        sort: 'date_last_updated',
        criteria: 'desc',
      },
    });

    const results = (paymentSearch.results ?? []).filter(
      (payment) => payment.external_reference === order.externalReference,
    );
    const sortedResults = this.sortPayments(results);
    const latestPayment = sortedResults[0];

    return {
      externalReference: order.externalReference,
      paymentAccountType,
      paymentAccountId,
      hasPayments: sortedResults.length > 0,
      paymentsCount: sortedResults.length,
      approvedPaymentsCount: sortedResults.filter(
        (payment) => payment.status === 'approved',
      ).length,
      latestStatus: latestPayment?.status ?? null,
      latestStatusDetail: latestPayment?.status_detail ?? null,
      payments: sortedResults.map((payment) =>
        this.toPaymentAttemptDto(payment),
      ),
      rawJson: JSON.stringify(
        {
          paging: paymentSearch.paging ?? null,
          results: sortedResults,
        },
        null,
        2,
      ),
    };
  }

  private async resolveAccessToken(order: OrderWithItems): Promise<{
    accessToken: string;
    paymentAccountId: string | null;
    paymentAccountType: PaymentAccountType;
  }> {
    if (order.paymentAccountType === PaymentAccountType.linked) {
      const orderWithPaymentAccount = order as OrderWithPaymentAccount;
      const linkedAccount =
        orderWithPaymentAccount.paymentAccount ??
        (order.paymentAccountId
          ? await this.accountRepository.findById(order.paymentAccountId)
          : null);

      if (!linkedAccount?.accessToken) {
        throw new BadRequestException(
          'La orden esperaba una cuenta vinculada de Mercado Pago, pero no la encontramos',
        );
      }

      if (!linkedAccount.isActive) {
        throw new BadRequestException(
          'La cuenta vinculada de Mercado Pago está inactiva',
        );
      }

      if (linkedAccount.tokenExpiration <= new Date()) {
        throw new BadRequestException(
          'La cuenta vinculada de Mercado Pago está vencida. Volvé a conectarla para buscar pagos',
        );
      }

      return {
        accessToken: linkedAccount.accessToken,
        paymentAccountId: linkedAccount.id,
        paymentAccountType: PaymentAccountType.linked,
      };
    }

    return {
      accessToken: this.configService.getOrThrow<string>('MERCADOPAGO_TOKEN'),
      paymentAccountId: order.paymentAccountId ?? null,
      paymentAccountType: PaymentAccountType.platform,
    };
  }

  private sortPayments(payments: PaymentSearchResult[]): PaymentSearchResult[] {
    return [...payments].sort((left, right) => {
      const leftTime = Date.parse(
        left.date_last_updated || left.date_approved || left.date_created || '',
      );
      const rightTime = Date.parse(
        right.date_last_updated ||
          right.date_approved ||
          right.date_created ||
          '',
      );

      if (Number.isNaN(leftTime) && Number.isNaN(rightTime)) return 0;
      if (Number.isNaN(leftTime)) return 1;
      if (Number.isNaN(rightTime)) return -1;

      return rightTime - leftTime;
    });
  }

  private toPaymentAttemptDto(
    payment: PaymentSearchResult,
  ): MercadoPagoPaymentAttemptAdminResponseDto {
    return {
      id: payment.id ?? '',
      status: payment.status ?? null,
      statusDetail: payment.status_detail ?? null,
      paymentMethodId: payment.payment_method_id ?? null,
      paymentTypeId: payment.payment_type_id ?? null,
      operationType: payment.operation_type ?? null,
      transactionAmount: payment.transaction_amount ?? null,
      totalPaidAmount: payment.transaction_details?.total_paid_amount ?? null,
      netReceivedAmount:
        payment.transaction_details?.net_received_amount ?? null,
      payerEmail: payment.payer?.email ?? null,
      liveMode: payment.live_mode ?? null,
      captured: payment.captured ?? null,
      dateCreated: payment.date_created ?? null,
      dateApproved: payment.date_approved ?? null,
      dateLastUpdated: payment.date_last_updated ?? null,
    };
  }
}
