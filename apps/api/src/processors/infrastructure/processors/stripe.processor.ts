import { Injectable } from '@nestjs/common';
import { PaymentProcessorInterface } from '../../domain/interfaces/payment-processor.interface';
import { PaymentMethod } from '../../domain/types/payment-method.type';
import {
  PaymentPayload,
  PaymentResult,
  OrderPaymentPayload,
} from '../../domain/types/payment.types';

@Injectable()
export class StripeProcessor implements PaymentProcessorInterface {
  readonly method = PaymentMethod.STRIPE;

  async pay(payload: PaymentPayload): Promise<PaymentResult> {
    void this.parsePayload(payload);

    // TODO: Integrate with the Stripe SDK and return its checkout URL.
    return {
      provider: this.method,
      checkoutUrl: 'https://stripe.example/checkout',
    };
  }

  private parsePayload(payload: PaymentPayload): OrderPaymentPayload {
    const candidate = payload as OrderPaymentPayload;

    if (
      !candidate ||
      !Array.isArray(candidate.items) ||
      !candidate.items.length
    ) {
      throw new Error('Stripe payment payload requires at least one item.');
    }

    return candidate;
  }
}
