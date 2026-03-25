import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/prisma/prisma.service';
import type { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import { PaymentMethod } from '@/processors/domain/types/payment-method.type';

export type ServiceChargeSource = 'global_default';
export type ServiceChargeContext = 'platform' | 'marketplace' | 'bank_transfer';

export interface ServiceChargeRates {
  activityId: string;
  hasLinkedMercadoPagoAccount: boolean;
  appliedContext: ServiceChargeContext;
  appliedRate: number;
  appliedBps: number;
  requestedPaymentMethod: PaymentMethod;
  platformRate: number;
  marketplaceRate: number;
  bankTransferRate: number;
  platformBps: number;
  marketplaceBps: number;
  bankTransferBps: number;
  source: ServiceChargeSource;
}

export interface ServiceChargeAmounts {
  subtotal: number;
  service: number;
  total: number;
  appliedRate: number;
}

@Injectable()
export class ServiceChargeService {
  private static readonly DEFAULT_PLATFORM_RATE = 0.15;
  private static readonly DEFAULT_MARKETPLACE_RATE = 0.05;
  private static readonly DEFAULT_BANK_TRANSFER_RATE = 0.03;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    @Inject('AccountRepositoryInterface')
    private readonly accountRepository: AccountRepositoryInterface,
  ) {}

  async getRatesByActivityId(
    activityId: string,
    paymentMethod: PaymentMethod = PaymentMethod.MERCADOPAGO,
  ): Promise<ServiceChargeRates> {
    const activity = await this.prismaService.activity.findUnique({
      where: { id: activityId },
      select: {
        id: true,
        organizerId: true,
      },
    });

    if (!activity) {
      throw new BadRequestException('No encontramos la actividad');
    }

    const defaultPlatformRate = this.readRateFromConfig(
      'DEFAULT_PLATFORM_SERVICE_RATE',
      ServiceChargeService.DEFAULT_PLATFORM_RATE,
    );
    const defaultMarketplaceRate = this.readRateFromConfig(
      'DEFAULT_MARKETPLACE_SERVICE_RATE',
      ServiceChargeService.DEFAULT_MARKETPLACE_RATE,
    );

    const platformRate = defaultPlatformRate;
    const marketplaceRate = defaultMarketplaceRate;
    const bankTransferRate = ServiceChargeService.DEFAULT_BANK_TRANSFER_RATE;
    // Reuse the same linked-account resolution used by order creation.
    const hasLinkedMercadoPagoAccount = Boolean(
      await this.accountRepository.findByUserId(activity.organizerId),
    );
    const appliedContext: ServiceChargeContext =
      paymentMethod === PaymentMethod.BANK_TRANSFER
        ? 'bank_transfer'
        : hasLinkedMercadoPagoAccount
          ? 'marketplace'
          : 'platform';
    const appliedRate =
      appliedContext === 'bank_transfer'
        ? bankTransferRate
        : appliedContext === 'marketplace'
          ? marketplaceRate
          : platformRate;
    const source: ServiceChargeSource = 'global_default';

    return {
      activityId: activity.id,
      hasLinkedMercadoPagoAccount,
      appliedContext,
      appliedRate,
      appliedBps: this.rateToBps(appliedRate),
      requestedPaymentMethod: paymentMethod,
      platformRate,
      marketplaceRate,
      bankTransferRate,
      platformBps: this.rateToBps(platformRate),
      marketplaceBps: this.rateToBps(marketplaceRate),
      bankTransferBps: this.rateToBps(bankTransferRate),
      source,
    };
  }

  async calculateFromSubtotal(
    activityId: string,
    subtotal: number,
    context: ServiceChargeContext,
  ): Promise<ServiceChargeAmounts> {
    const rates = await this.getRatesByActivityId(activityId);
    const appliedRate =
      context === 'bank_transfer'
        ? rates.bankTransferRate
        : context === 'marketplace'
          ? rates.marketplaceRate
          : rates.platformRate;
    const service = Math.round(subtotal * appliedRate);

    return {
      subtotal,
      service,
      total: subtotal + service,
      appliedRate,
    };
  }

  async calculateFromSubtotalWithAppliedContext(
    activityId: string,
    subtotal: number,
    paymentMethod: PaymentMethod = PaymentMethod.MERCADOPAGO,
  ): Promise<ServiceChargeAmounts> {
    const rates = await this.getRatesByActivityId(activityId, paymentMethod);
    const service = Math.round(subtotal * rates.appliedRate);

    return {
      subtotal,
      service,
      total: subtotal + service,
      appliedRate: rates.appliedRate,
    };
  }

  async calculateFromTotal(
    activityId: string,
    total: number,
    context: ServiceChargeContext,
  ): Promise<ServiceChargeAmounts> {
    const rates = await this.getRatesByActivityId(activityId);
    const appliedRate =
      context === 'bank_transfer'
        ? rates.bankTransferRate
        : context === 'marketplace'
          ? rates.marketplaceRate
          : rates.platformRate;
    const service = Math.round(total * appliedRate);

    return {
      subtotal: Math.max(total - service, 0),
      service,
      total,
      appliedRate,
    };
  }

  async calculateFromTotalWithAppliedContext(
    activityId: string,
    total: number,
    paymentMethod: PaymentMethod = PaymentMethod.MERCADOPAGO,
  ): Promise<ServiceChargeAmounts> {
    const rates = await this.getRatesByActivityId(activityId, paymentMethod);
    const service = Math.round(total * rates.appliedRate);

    return {
      subtotal: Math.max(total - service, 0),
      service,
      total,
      appliedRate: rates.appliedRate,
    };
  }

  private rateToBps(rate: number): number {
    return Math.round(rate * 10_000);
  }

  private readRateFromConfig(key: string, fallback: number): number {
    const raw = this.configService.get<string>(key);
    if (!raw) {
      return fallback;
    }

    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
}
