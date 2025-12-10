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
    const accessToken =
      this.configService.getOrThrow<string>('MERCADOPAGO_TOKEN');

    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);

    const externalReference = parsedPayload.externalReference ?? uuid();
    const apiUrl = this.configService.getOrThrow<string>('API_URL');

    // Build URLs using API_URL
    const notificationUrl =
      parsedPayload.notificationUrl || `${apiUrl}/orders/webhooks/mercadopago`;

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

    const serviceAmount =
      parsedPayload.service ??
      Number((parsedPayload.subtotal * 0.15).toFixed(2));

    if (serviceAmount > 0) {
      items.push({
        id: 'service_fee',
        title: 'Service Fee',
        quantity: 1,
        unit_price: serviceAmount,
        currency_id:
          parsedPayload.currency || MercadoPagoProcessor.DEFAULT_CURRENCY,
      });
    }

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
