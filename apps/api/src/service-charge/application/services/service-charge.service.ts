import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/prisma/prisma.service';

export type ServiceChargeSource = 'global_default';
export type ServiceChargeContext = 'platform' | 'marketplace';

export interface ServiceChargeRates {
  activityId: string;
  platformRate: number;
  marketplaceRate: number;
  platformBps: number;
  marketplaceBps: number;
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
  private static readonly DEFAULT_RATE = 0.15;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async getRatesByActivityId(activityId: string): Promise<ServiceChargeRates> {
    const activity = await this.prismaService.activity.findUnique({
      where: { id: activityId },
      select: {
        id: true,
      },
    });

    if (!activity) {
      throw new BadRequestException('Activity not found');
    }

    const defaultPlatformRate = this.readRateFromConfig(
      'DEFAULT_PLATFORM_SERVICE_RATE',
      ServiceChargeService.DEFAULT_RATE,
    );
    const defaultMarketplaceRate = this.readRateFromConfig(
      'DEFAULT_MARKETPLACE_SERVICE_RATE',
      this.readRateFromConfig(
        'MERCADOPAGO_MARKETPLACE_FEE',
        ServiceChargeService.DEFAULT_RATE,
      ),
    );

    const platformRate = defaultPlatformRate;
    const marketplaceRate = defaultMarketplaceRate;
    const source: ServiceChargeSource = 'global_default';

    return {
      activityId: activity.id,
      platformRate,
      marketplaceRate,
      platformBps: this.rateToBps(platformRate),
      marketplaceBps: this.rateToBps(marketplaceRate),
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
      context === 'marketplace' ? rates.marketplaceRate : rates.platformRate;
    const service = Math.round(subtotal * appliedRate);

    return {
      subtotal,
      service,
      total: subtotal + service,
      appliedRate,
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
