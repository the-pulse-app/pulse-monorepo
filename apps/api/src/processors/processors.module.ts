import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { PaymentProcessorsService } from './application/services/payment-processors.service';
import { MercadoPagoProcessor } from './infrastructure/processors/mercadopago.processor';
import { StripeProcessor } from './infrastructure/processors/stripe.processor';
import { PAYMENT_PROCESSOR_REGISTRY } from './processors.tokens';
import { ServiceChargeModule } from '@/service-charge/service-charge.module';

@Module({
  imports: [ConfigModule, PrismaModule, AuthModule, ServiceChargeModule],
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
