import { Module, forwardRef } from '@nestjs/common';
import { OrderAdminController } from '@/order/presentation/controllers/order.admin.controller';
import { OrderController } from '@/order/presentation/controllers/order.api.controller';
import { OrderItemController } from '@/order/presentation/controllers/order-item.api.controller';
import { CreateOrderUseCase } from '@/order/application/use-cases/create-order.use-case';
import { FindOrderUseCase } from '@/order/application/use-cases/find-order.use-case';
import { UpdateOrderUseCase } from '@/order/application/use-cases/update-order.use-case';
import { DeleteOrderUseCase } from '@/order/application/use-cases/delete-order.use-case';
import { ScanOrderItemUseCase } from '@/order/application/use-cases/scan-order-item.use-case';
import { TransferOrderItemUseCase } from '@/order/application/use-cases/transfer-order-item.use-case';
import { FindUserOrderItemsUseCase } from '@/order/application/use-cases/find-user-order-items.use-case';
import { FindUserActivityOrderItemsUseCase } from '@/order/application/use-cases/find-user-activity-order-items.use-case';
import { FindOrderItemTransfersUseCase } from '@/order/application/use-cases/find-order-item-transfers.use-case';
import { AssignOrderItemScheduleUseCase } from '@/order/application/use-cases/assign-order-item-schedule.use-case';
import { ProcessWebhookPaymentUseCase } from '@/order/application/use-cases/process-webhook-payment.use-case';
import { ClaimFreeTicketUseCase } from '@/order/application/use-cases/claim-free-ticket.use-case';
import { UploadBankTransferReceiptUseCase } from '@/order/application/use-cases/upload-bank-transfer-receipt.use-case';
import { GetBankTransferReceiptUrlUseCase } from '@/order/application/use-cases/get-bank-transfer-receipt-url.use-case';
import { ApproveBankTransferUseCase } from '@/order/application/use-cases/approve-bank-transfer.use-case';
import { GetMercadoPagoPaymentsUseCase } from '@/order/application/use-cases/get-mercadopago-payments.use-case';
import { OrderApprovedEmailService } from '@/order/application/services/order-approved-email.service';
import { AssignOrderItemScheduleValidator } from '@/order/application/services/assign-order-item-schedule.validator';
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
import { ServiceChargeModule } from '@/service-charge/service-charge.module';
import { UploadsModule } from '@/uploads/uploads.module';
import { LedgerModule } from '@/ledger/ledger.module';
@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SupabaseModule,
    SellableModule,
    ProcessorsModule,
    ScheduleModule,
    ServiceChargeModule,
    UploadsModule,
    LedgerModule,
    forwardRef(() => ActivityModule),
  ],
  controllers: [OrderAdminController, OrderController, OrderItemController],
  providers: [
    // Use Cases
    CreateOrderUseCase,
    FindOrderUseCase,
    UpdateOrderUseCase,
    DeleteOrderUseCase,
    ScanOrderItemUseCase,
    TransferOrderItemUseCase,
    FindUserOrderItemsUseCase,
    FindUserActivityOrderItemsUseCase,
    FindOrderItemTransfersUseCase,
    AssignOrderItemScheduleUseCase,
    ProcessWebhookPaymentUseCase,
    ClaimFreeTicketUseCase,
    UploadBankTransferReceiptUseCase,
    GetBankTransferReceiptUrlUseCase,
    ApproveBankTransferUseCase,
    GetMercadoPagoPaymentsUseCase,
    OrderApprovedEmailService,
    AssignOrderItemScheduleValidator,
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
    ScanOrderItemUseCase,
    TransferOrderItemUseCase,
    FindUserOrderItemsUseCase,
    FindUserActivityOrderItemsUseCase,
    FindOrderItemTransfersUseCase,
    AssignOrderItemScheduleUseCase,
    ProcessWebhookPaymentUseCase,
    ClaimFreeTicketUseCase,
    UploadBankTransferReceiptUseCase,
    GetBankTransferReceiptUrlUseCase,
    ApproveBankTransferUseCase,
    GetMercadoPagoPaymentsUseCase,
    OrderApprovedEmailService,
  ],
})
export class OrderModule {}
