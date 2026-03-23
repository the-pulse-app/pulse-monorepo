import { Module } from '@nestjs/common';
import { PrismaModule } from '@/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyPrismaRepository } from '@/company/infrastructure/persistence/prisma/repositories/company-prisma.repository';
import { LedgerRepositoryInterface } from '@/ledger/domain/interfaces/ledger.repository-interface';
import { LedgerPrismaRepository } from '@/ledger/infrastructure/persistence/prisma/repositories/ledger-prisma.repository';
import { LedgerDomainService } from '@/ledger/domain/services/ledger.domain-service';
import { AppendLedgerEntryUseCase } from '@/ledger/application/use-cases/append-ledger-entry.use-case';
import { CreateCustomerLedgerUseCase } from '@/ledger/application/use-cases/create-customer-ledger.use-case';
import { DistributeCompanyCreditsUseCase } from '@/ledger/application/use-cases/distribute-company-credits.use-case';
import { GetCompanyBalanceUseCase } from '@/ledger/application/use-cases/get-company-balance.use-case';
import { GetLedgerBalanceUseCase } from '@/ledger/application/use-cases/get-ledger-balance.use-case';
import { RecordOrderRedemptionUseCase } from '@/ledger/application/use-cases/record-order-redemption.use-case';
import { ResolveCompanyLedgerScopeUseCase } from '@/ledger/application/use-cases/resolve-company-ledger-scope.use-case';
import { LedgerController } from '@/ledger/presentation/controllers/ledger.api.controller';
import { LedgerAdminController } from '@/ledger/presentation/controllers/ledger.admin.controller';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule],
  controllers: [LedgerController, LedgerAdminController],
  providers: [
    LedgerDomainService,
    AppendLedgerEntryUseCase,
    CreateCustomerLedgerUseCase,
    DistributeCompanyCreditsUseCase,
    GetCompanyBalanceUseCase,
    GetLedgerBalanceUseCase,
    RecordOrderRedemptionUseCase,
    ResolveCompanyLedgerScopeUseCase,
    {
      provide: LedgerRepositoryInterface,
      useClass: LedgerPrismaRepository,
    },
    {
      provide: CompanyRepositoryInterface,
      useClass: CompanyPrismaRepository,
    },
  ],
  exports: [
    LedgerRepositoryInterface,
    LedgerDomainService,
    AppendLedgerEntryUseCase,
    CreateCustomerLedgerUseCase,
    DistributeCompanyCreditsUseCase,
    GetCompanyBalanceUseCase,
    GetLedgerBalanceUseCase,
    RecordOrderRedemptionUseCase,
    ResolveCompanyLedgerScopeUseCase,
  ],
})
export class LedgerModule {}
