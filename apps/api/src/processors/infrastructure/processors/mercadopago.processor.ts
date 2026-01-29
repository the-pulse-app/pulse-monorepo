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
import type { AccountRepositoryInterface } from '../../../accounts/domain/interfaces/account.repository-interface';
import { parseMarketplaceFeeRate, roundMoney } from './mercadopago.fees';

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
    account: any,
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
    const successUrl =
      this.configService.get<string>('MERCADOPAGO_SUCCESS_URL') ||
      `${backUrlBase}/success`;
    const failureUrl =
      this.configService.get<string>('MERCADOPAGO_FAILURE_URL') ||
      `${backUrlBase}/failure`;
    const pendingUrl =
      this.configService.get<string>('MERCADOPAGO_PENDING_URL') ||
      `${backUrlBase}/pending`;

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

    const marketplaceFeeRate = parseMarketplaceFeeRate(
      this.configService.get<string>('MERCADOPAGO_MARKETPLACE_FEE', '0.5'),
      0.15,
    );

    // Match existing order logic: buyer pays `subtotal + service`, and platform
    // keeps `marketplace_fee` so the merchant receives (roughly) `subtotal`.
    const serviceAmount =
      Number.isFinite(payload.service) && payload.service > 0
        ? payload.service
        : roundMoney(payload.subtotal * marketplaceFeeRate);
    if (serviceAmount > 0) {
      items.push({
        id: 'service_fee',
        title: 'Service Fee',
        quantity: 1,
        unit_price: serviceAmount,
        currency_id: payload.currency || MercadoPagoProcessor.DEFAULT_CURRENCY,
      });
    }

    const totalToCharge = roundMoney(
      items.reduce(
        (sum, item) => sum + Number(item.unit_price) * Number(item.quantity),
        0,
      ),
    );
    const marketplaceFee = Math.min(serviceAmount, totalToCharge);
    const merchantAmount = roundMoney(totalToCharge - marketplaceFee);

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
      // Restrict payment methods like Bombo offers
      payment_methods: {
        excluded_payment_types: [
          { id: 'credit_card' },
          { id: 'atm' },
          { id: 'ticket' },
          { id: 'digital_currency' },
          { id: 'prepaid_card' },
        ],
      },
      // Only allow registered MP users
      purpose: 'wallet_purchase',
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
        subtotal: payload.subtotal,
        service: payload.service,
        total: payload.total,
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

    // Add service fee (existing logic)
    const serviceAmount =
      payload.service ?? Number((payload.subtotal * 0.15).toFixed(2));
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
        subtotal: payload.subtotal,
        service: payload.service,
        total: payload.total,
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

  private async getUserAccount(userId?: string): Promise<any> {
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
}
