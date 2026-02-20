import { Module, forwardRef } from '@nestjs/common';
import { OrderAdminController } from '@/order/presentation/controllers/order.admin.controller';
import { OrderController } from '@/order/presentation/controllers/order.api.controller';
import { TicketController } from '@/order/presentation/controllers/ticket.api.controller';
import { CreateOrderUseCase } from '@/order/application/use-cases/create-order.use-case';
import { FindOrderUseCase } from '@/order/application/use-cases/find-order.use-case';
import { UpdateOrderUseCase } from '@/order/application/use-cases/update-order.use-case';
import { DeleteOrderUseCase } from '@/order/application/use-cases/delete-order.use-case';
import { ScanTicketUseCase } from '@/order/application/use-cases/scan-ticket.use-case';
import { TransferTicketUseCase } from '@/order/application/use-cases/transfer-ticket.use-case';
import { FindUserTicketsUseCase } from '@/order/application/use-cases/find-user-tickets.use-case';
import { FindTicketTransfersUseCase } from '@/order/application/use-cases/find-ticket-transfers.use-case';
import { ProcessWebhookPaymentUseCase } from '@/order/application/use-cases/process-webhook-payment.use-case';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { OrderPrismaRepository } from '@/order/infrastructure/persistence/prisma/repositories/order-prisma.repository';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { SellableModule } from '@/sellable/sellable.module';
import { PrismaModule } from '@/prisma/prisma.module';
import { MercadoPagoWebhookVerifierService } from '@/order/infrastructure/services/mercadopago-webhook-verifier.service';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { ProcessorsModule } from '@/processors/processors.module';
import { ScheduleModule } from '@/schedule/schedule.module';
import { ActivityModule } from '@/activity/activity.module';
import { AmbassadorCodesModule } from '@/ambassador-codes/ambassador-codes.module';
@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SupabaseModule,
    SellableModule,
    ProcessorsModule,
    ScheduleModule,
    forwardRef(() => ActivityModule),
    forwardRef(() => AmbassadorCodesModule),
  ],
  controllers: [OrderAdminController, OrderController, TicketController],
  providers: [
    // Use Cases
    CreateOrderUseCase,
    FindOrderUseCase,
    UpdateOrderUseCase,
    DeleteOrderUseCase,
    ScanTicketUseCase,
    TransferTicketUseCase,
    FindUserTicketsUseCase,
    FindTicketTransfersUseCase,
    ProcessWebhookPaymentUseCase,
    // Domain Services
    OrderDomainService,
    SellableDomainService,
    // Infrastructure Services
    MercadoPagoWebhookVerifierService,
    // Infrastructure
    {
      provide: OrderRepositoryInterface,
      useClass: OrderPrismaRepository,
    },
  ],
  exports: [
    OrderDomainService,
    OrderRepositoryInterface,
    CreateOrderUseCase,
    FindOrderUseCase,
    UpdateOrderUseCase,
    DeleteOrderUseCase,
    ScanTicketUseCase,
    TransferTicketUseCase,
    FindUserTicketsUseCase,
    FindTicketTransfersUseCase,
    ProcessWebhookPaymentUseCase,
  ],
})
export class OrderModule {}
