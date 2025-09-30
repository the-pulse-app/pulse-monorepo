import { PaymentPayload, PaymentResult } from '../types/payment.types';
import { PaymentMethod } from '../types/payment-method.type';

export abstract class PaymentProcessorInterface {
  abstract readonly method: PaymentMethod;
  abstract pay(payload: PaymentPayload): Promise<PaymentResult>;
}
