import { Injectable } from '@nestjs/common';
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

@Injectable()
export class MercadoPagoProcessor implements PaymentProcessorInterface {
  readonly method = PaymentMethod.MERCADOPAGO;

  private static readonly DEFAULT_CURRENCY = 'ARS';

  constructor(private readonly configService: ConfigService) {}

  async pay(payload: PaymentPayload): Promise<PaymentResult> {
    const parsedPayload = this.parsePayload(payload);
    const accessToken = this.configService.get<string>('MERCADOPAGO_TOKEN');

    if (!accessToken) {
      throw new Error('Mercado Pago access token is not configured.');
    }

    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);

    const externalReference = parsedPayload.externalReference ?? uuid();
    const baseUrl = this.configService.get<string>('BASE_URL');

    if (!baseUrl) {
      throw new Error('BASE_URL environment variable is not configured.');
    }

    // Use BASE_URL to construct notification and redirect URLs
    const notificationUrl =
      parsedPayload.notificationUrl ||
      this.configService.get<string>('MERCADOPAGO_NOTIFICATION_URL') ||
      `${baseUrl}/api/orders/webhooks/mercadopago`;

    const successUrl =
      this.configService.get<string>('MERCADOPAGO_SUCCESS_URL') ||
      `${baseUrl}/payment/success`;

    const failureUrl =
      this.configService.get<string>('MERCADOPAGO_FAILURE_URL') ||
      `${baseUrl}/payment/failure`;

    const pendingUrl =
      this.configService.get<string>('MERCADOPAGO_PENDING_URL') ||
      `${baseUrl}/payment/pending`;

    const items: Items[] = parsedPayload.items.map((item) => ({
      id: item.id,
      title: item.title,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      currency_id:
        item.currency ||
        parsedPayload.currency ||
        MercadoPagoProcessor.DEFAULT_CURRENCY,
    }));

    const body: PreferenceRequest = {
      items,
      external_reference: externalReference,
      metadata: {
        order: {
          userId: parsedPayload.userId,
          activityId: parsedPayload.activityId,
          ambassadorId: parsedPayload.ambassadorId ?? null,
          subtotal: parsedPayload.subtotal,
          service: parsedPayload.service,
          total: parsedPayload.total,
        },
      },
    };

    if (notificationUrl) {
      body.notification_url = notificationUrl;
    }

    // Set all back URLs for different payment states
    body.back_urls = {
      success: successUrl,
      failure: failureUrl,
      pending: pendingUrl,
    };

    const preferenceResponse = await preference.create({ body });

    const checkoutUrl =
      preferenceResponse.init_point || preferenceResponse.sandbox_init_point;

    if (!checkoutUrl) {
      throw new Error('Mercado Pago preference did not return a checkout URL.');
    }

    return {
      provider: this.method,
      checkoutUrl,
      raw: preferenceResponse,
    };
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
