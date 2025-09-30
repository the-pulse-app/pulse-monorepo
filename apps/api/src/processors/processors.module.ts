import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentProcessorsService } from './application/services/payment-processors.service';
import { MercadoPagoProcessor } from './infrastructure/processors/mercadopago.processor';
import { StripeProcessor } from './infrastructure/processors/stripe.processor';
import { PAYMENT_PROCESSOR_REGISTRY } from './processors.tokens';

@Module({
  imports: [ConfigModule],
  providers: [
    MercadoPagoProcessor,
    StripeProcessor,
    {
      provide: PAYMENT_PROCESSOR_REGISTRY,
      useFactory: (
        mercadopagoProcessor: MercadoPagoProcessor,
        stripeProcessor: StripeProcessor,
      ) => [mercadopagoProcessor, stripeProcessor],
      inject: [MercadoPagoProcessor, StripeProcessor],
    },
    PaymentProcessorsService,
  ],
  exports: [PaymentProcessorsService],
})
export class ProcessorsModule {}
