import { Inject, Injectable } from '@nestjs/common';
import { PaymentProcessorInterface } from '../../domain/interfaces/payment-processor.interface';
import { PaymentMethod } from '../../domain/types/payment-method.type';
import {
  PaymentPayload,
  PaymentResult,
} from '../../domain/types/payment.types';
import { PAYMENT_PROCESSOR_REGISTRY } from '../../processors.tokens';

@Injectable()
export class PaymentProcessorsService {
  constructor(
    @Inject(PAYMENT_PROCESSOR_REGISTRY)
    private readonly processors: PaymentProcessorInterface[],
  ) {}

  async payWith(
    payload: PaymentPayload,
    method: PaymentMethod,
  ): Promise<PaymentResult> {
    const processor = this.processors.find(
      (candidate) => candidate.method === method,
    );

    if (!processor) {
      throw new Error(`Método de pago no soportado: ${method}`);
    }

    return processor.pay(payload);
  }
}
