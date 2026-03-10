import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import { MercadoPagoConfig, Preference } from 'mercadopago';
import type { Items } from 'mercadopago/dist/clients/commonTypes';
import type { PreferenceRequest } from 'mercadopago/dist/clients/preference/commonTypes';
import { PaymentProcessorInterface } from '../../domain/interfaces/payment-processor.interface';
import { PaymentMethod } from '../../domain/types/payment-method.type';
import {
  PaymentPayload,
  PaymentResult,
  OrderPaymentPayload,
} from '../../domain/types/payment.types';
import type {
  AccountRepositoryInterface,
  AccountWithRelations,
} from '../../../accounts/domain/interfaces/account.repository-interface';
import { ServiceChargeService } from '@/service-charge/application/services/service-charge.service';

interface EnhancedPaymentPayload extends PaymentPayload {
  organizationId?: string;
  activityId?: string;
  activityOwnerId?: string; // User ID of the activity owner
}

@Injectable()
export class MercadoPagoProcessor implements PaymentProcessorInterface {
  readonly method = PaymentMethod.MERCADOPAGO;

  private static readonly DEFAULT_CURRENCY = 'ARS';

  constructor(
    private readonly configService: ConfigService,
    private readonly serviceChargeService: ServiceChargeService,
    @Inject('AccountRepositoryInterface')
    private readonly accountsRepository: AccountRepositoryInterface,
  ) {}

  async pay(payload: EnhancedPaymentPayload): Promise<PaymentResult> {
    const parsedPayload = this.parsePayload(payload);

    // Get activity owner's MP account if available
    const userAccount = await this.getUserAccount(payload.activityOwnerId);

    if (userAccount && payload.activityOwnerId) {
      // Use user's MP account (marketplace payment)
      return this.createMarketplacePayment(
        parsedPayload,
        userAccount,
        payload.activityOwnerId,
        payload.organizationId,
      );
    } else {
      // Fallback to platform account (direct payment)
      return this.createDirectPayment(parsedPayload);
    }
  }

  /**
   * Create marketplace payment using user's MP account
   */
  private async createMarketplacePayment(
    payload: OrderPaymentPayload,
    account: AccountWithRelations,
    activityOwnerId: string,
    organizationId?: string,
  ): Promise<PaymentResult> {
    // Check if token needs refresh
    if (account.tokenExpiration <= new Date()) {
      // Token expired - this should be handled by a background job
      // For now, fall back to direct payment
      return this.createDirectPayment(payload);
    }

    const client = new MercadoPagoConfig({ accessToken: account.accessToken });
    const preference = new Preference(client);

    const externalReference = payload.externalReference ?? uuid();
    const apiUrl = this.configService.getOrThrow<string>('API_URL');

    // Build URLs
    const notificationUrl =
      payload.notificationUrl || `${apiUrl}/orders/webhooks/mercadopago`;
    const backUrlBase = `${apiUrl}/orders/payment`;
    const successUrl = this.appendMarketplaceContext(
      this.configService.get<string>('MERCADOPAGO_SUCCESS_URL') ||
        `${backUrlBase}/success`,
      externalReference,
      organizationId,
    );
    const failureUrl = this.appendMarketplaceContext(
      this.configService.get<string>('MERCADOPAGO_FAILURE_URL') ||
        `${backUrlBase}/failure`,
      externalReference,
      organizationId,
    );
    const pendingUrl = this.appendMarketplaceContext(
      this.configService.get<string>('MERCADOPAGO_PENDING_URL') ||
        `${backUrlBase}/pending`,
      externalReference,
      organizationId,
    );

    const subtotal = this.calculateSubtotalFromItems(payload.items);
    const chargeCalculation =
      await this.serviceChargeService.calculateFromSubtotal(
        payload.activityId,
        subtotal,
        'marketplace',
      );
    const serviceAmount = chargeCalculation.service;
    const total = chargeCalculation.total;

    // Build items
    const items: Items[] = payload.items.map((item) => ({
      id: item.id,
      title: item.title,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      currency_id:
        item.currency ||
        payload.currency ||
        MercadoPagoProcessor.DEFAULT_CURRENCY,
    }));

    // Add service fee as a separate item so the payer pays (subtotal + service),
    // while the seller still "sells" the original item amount.
    if (serviceAmount > 0) {
      items.push({
        id: 'service_fee',
        title: 'Service Fee',
        quantity: 1,
        unit_price: serviceAmount,
        currency_id: payload.currency || MercadoPagoProcessor.DEFAULT_CURRENCY,
      });
    }

    const marketplaceFee = serviceAmount;
    const marketplaceFeeRate = chargeCalculation.appliedRate;
    const merchantAmount = total - marketplaceFee;

    const body: PreferenceRequest = {
      items,
      external_reference: externalReference,
      marketplace_fee: marketplaceFee, // Pulse platform keeps percentage
      notification_url: notificationUrl,
      back_urls: {
        success: successUrl,
        failure: failureUrl,
        pending: pendingUrl,
      },
      auto_return: 'approved',
      metadata: {
        organization_id: organizationId,
        activity_owner_id: activityOwnerId,
        marketplace_payment: true,
        payment_account_type: 'linked',
        payment_account_id: account.id,
        platform_fee: marketplaceFee,
        merchant_amount: merchantAmount,
        fee_rate: marketplaceFeeRate,
        activity_id: payload.activityId,
        user_id: payload.userId,
        subtotal,
        service: serviceAmount,
        total,
      },
    };

    const preferenceResponse = await preference.create({ body });
    const checkoutUrl =
      preferenceResponse.init_point || preferenceResponse.sandbox_init_point;

    if (!checkoutUrl) {
      throw new Error('MercadoPago preference did not return a checkout URL.');
    }

    return {
      provider: this.method,
      checkoutUrl,
      raw: {
        ...preferenceResponse,
        payment_type: 'marketplace',
        marketplace_fee: marketplaceFee,
        merchant_amount: merchantAmount,
      },
    };
  }

  /**
   * Create direct payment to platform account (existing logic)
   */
  private async createDirectPayment(
    payload: OrderPaymentPayload,
  ): Promise<PaymentResult> {
    const accessToken =
      this.configService.getOrThrow<string>('MERCADOPAGO_TOKEN');
    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);

    const externalReference = payload.externalReference ?? uuid();
    const apiUrl = this.configService.getOrThrow<string>('API_URL');

    // Build URLs
    const notificationUrl =
      payload.notificationUrl || `${apiUrl}/orders/webhooks/mercadopago`;
    const backUrlBase = `${apiUrl}/orders/payment`;
    const successUrl =
      this.configService.get<string>('MERCADOPAGO_SUCCESS_URL') ||
      `${backUrlBase}/success`;
    const failureUrl =
      this.configService.get<string>('MERCADOPAGO_FAILURE_URL') ||
      `${backUrlBase}/failure`;
    const pendingUrl =
      this.configService.get<string>('MERCADOPAGO_PENDING_URL') ||
      `${backUrlBase}/pending`;

    const subtotal = this.calculateSubtotalFromItems(payload.items);
    const chargeCalculation =
      await this.serviceChargeService.calculateFromSubtotal(
        payload.activityId,
        subtotal,
        'platform',
      );
    const serviceAmount = chargeCalculation.service;
    const total = chargeCalculation.total;

    const items: Items[] = payload.items.map((item) => ({
      id: item.id,
      title: item.title,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      currency_id:
        item.currency ||
        payload.currency ||
        MercadoPagoProcessor.DEFAULT_CURRENCY,
    }));

    // Add service fee (recalculated server-side from item subtotal)
    if (serviceAmount > 0) {
      items.push({
        id: 'service_fee',
        title: 'Service Fee',
        quantity: 1,
        unit_price: serviceAmount,
        currency_id: payload.currency || MercadoPagoProcessor.DEFAULT_CURRENCY,
      });
    }

    const body: PreferenceRequest = {
      items,
      external_reference: externalReference,
      notification_url: notificationUrl,
      back_urls: {
        success: successUrl,
        failure: failureUrl,
        pending: pendingUrl,
      },
      auto_return: 'approved',
      metadata: {
        organization_id: payload.organizationId,
        marketplace_payment: false,
        platform_payment: true,
        payment_account_type: 'platform',
        activity_id: payload.activityId,
        user_id: payload.userId,
        subtotal,
        service: serviceAmount,
        total,
      },
    };

    const preferenceResponse = await preference.create({ body });
    const checkoutUrl =
      preferenceResponse.init_point || preferenceResponse.sandbox_init_point;

    if (!checkoutUrl) {
      throw new Error('MercadoPago preference did not return a checkout URL.');
    }

    return {
      provider: this.method,
      checkoutUrl,
      raw: {
        ...preferenceResponse,
        payment_type: 'direct',
      },
    };
  }

  private async getUserAccount(
    userId?: string,
  ): Promise<AccountWithRelations | null> {
    if (!userId) return null;
    return this.accountsRepository.findByUserId(userId);
  }

  private parsePayload(payload: PaymentPayload): OrderPaymentPayload {
    const candidate = payload as OrderPaymentPayload;

    if (
      !candidate ||
      !Array.isArray(candidate.items) ||
      !candidate.items.length
    ) {
      throw new Error(
        'Mercado Pago payment payload requires at least one item.',
      );
    }

    return candidate;
  }

  private calculateSubtotalFromItems(
    items: OrderPaymentPayload['items'],
  ): number {
    return Number(
      items
        .reduce(
          (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
          0,
        )
        .toFixed(2),
    );
  }

  private appendMarketplaceContext(
    url: string,
    externalReference: string,
    organizationId?: string,
  ): string {
    const enrichedUrl = new URL(url);
    enrichedUrl.searchParams.set('external_reference', externalReference);
    if (organizationId) {
      enrichedUrl.searchParams.set('organization_id', organizationId);
    }
    return enrichedUrl.toString();
  }
}
