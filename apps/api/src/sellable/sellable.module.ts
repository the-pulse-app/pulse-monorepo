import { Module } from '@nestjs/common';
import { SellableAdminController } from './presentation/controllers/sellable.admin.controller';
import { CreateSellableUseCase } from './application/use-cases/create-sellable.use-case';
import { FindSellableUseCase } from './application/use-cases/find-sellable.use-case';
import { UpdateSellableUseCase } from './application/use-cases/update-sellable.use-case';
import { DeleteSellableUseCase } from './application/use-cases/delete-sellable.use-case';
import { SellableDomainService } from './domain/services/sellable.domain-service';
import { SellableStockService } from './application/services/sellable-stock.service';
import { SellableRepositoryInterface } from './domain/interfaces/sellable.repository-interface';
import { SellablePrismaRepository } from './infrastructure/persistence/prisma/repositories/sellable-prisma.repository';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule],
  controllers: [SellableAdminController],
  providers: [
    // Use Cases
    CreateSellableUseCase,
    FindSellableUseCase,
    UpdateSellableUseCase,
    DeleteSellableUseCase,
    // Application Services
    SellableStockService,
    // Domain Services
    SellableDomainService,
    // Infrastructure
    {
      provide: SellableRepositoryInterface,
      useClass: SellablePrismaRepository,
    },
  ],
  exports: [
    SellableDomainService,
    SellableStockService,
    SellableRepositoryInterface,
    FindSellableUseCase,
  ],
})
export class SellableModule {}
