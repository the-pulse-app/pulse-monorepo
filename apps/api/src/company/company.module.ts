import { forwardRef, Module } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyPrismaRepository } from '@/company/infrastructure/persistence/prisma/repositories/company-prisma.repository';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { CreateCompanyUseCase } from '@/company/application/use-cases/create-company.use-case';
import { FindCompanyUseCase } from '@/company/application/use-cases/find-company.use-case';
import { FindAllCompaniesUseCase } from '@/company/application/use-cases/find-all-companies.use-case';
import { UpdateCompanyUseCase } from '@/company/application/use-cases/update-company.use-case';
import { DeleteCompanyUseCase } from '@/company/application/use-cases/delete-company.use-case';
import { FindCompanyEmployersUseCase } from '@/company/application/use-cases/find-company-employers.use-case';
import { FindCompanyEmployeesUseCase } from '@/company/application/use-cases/find-company-employees.use-case';
import { CreateCompanyProfileInviteUseCase } from '@/company/application/use-cases/create-company-profile-invite.use-case';
import { BulkCreateCompanyProfileInvitesUseCase } from '@/company/application/use-cases/bulk-create-company-profile-invites.use-case';
import { AssignEmployerToCompanyUseCase } from '@/company/application/use-cases/assign-employer-to-company.use-case';
import { AssignEmployeeToCompanyUseCase } from '@/company/application/use-cases/assign-employee-to-company.use-case';
import { ResendCompanyProfileInviteUseCase } from '@/company/application/use-cases/resend-company-profile-invite.use-case';
import { RevokeCompanyProfileInviteUseCase } from '@/company/application/use-cases/revoke-company-profile-invite.use-case';
import { UnassignEmployerFromCompanyUseCase } from '@/company/application/use-cases/unassign-employer-from-company.use-case';
import { UnassignEmployeeFromCompanyUseCase } from '@/company/application/use-cases/unassign-employee-from-company.use-case';
import { ResolveEmployerCompanyUseCase } from '@/company/application/use-cases/resolve-employer-company.use-case';
import { CompanyEmailService } from '@/company/application/services/company-email.service';
import { PrismaModule } from '@/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { CompanyAdminController } from '@/company/presentation/controllers/company.admin.controller';
import { LedgerModule } from '@/ledger/ledger.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SupabaseModule,
    forwardRef(() => LedgerModule),
  ],
  controllers: [CompanyAdminController],
  providers: [
    CompanyDomainService,
    CreateCompanyUseCase,
    FindCompanyUseCase,
    FindAllCompaniesUseCase,
    UpdateCompanyUseCase,
    DeleteCompanyUseCase,
    FindCompanyEmployersUseCase,
    FindCompanyEmployeesUseCase,
    CreateCompanyProfileInviteUseCase,
    BulkCreateCompanyProfileInvitesUseCase,
    AssignEmployerToCompanyUseCase,
    AssignEmployeeToCompanyUseCase,
    ResendCompanyProfileInviteUseCase,
    RevokeCompanyProfileInviteUseCase,
    UnassignEmployerFromCompanyUseCase,
    UnassignEmployeeFromCompanyUseCase,
    ResolveEmployerCompanyUseCase,
    CompanyEmailService,
    {
      provide: CompanyRepositoryInterface,
      useClass: CompanyPrismaRepository,
    },
  ],
  exports: [
    CompanyRepositoryInterface,
    CompanyDomainService,
    CreateCompanyUseCase,
    FindCompanyUseCase,
    FindAllCompaniesUseCase,
    UpdateCompanyUseCase,
    DeleteCompanyUseCase,
    FindCompanyEmployersUseCase,
    FindCompanyEmployeesUseCase,
    CreateCompanyProfileInviteUseCase,
    BulkCreateCompanyProfileInvitesUseCase,
    AssignEmployerToCompanyUseCase,
    AssignEmployeeToCompanyUseCase,
    ResendCompanyProfileInviteUseCase,
    RevokeCompanyProfileInviteUseCase,
    UnassignEmployerFromCompanyUseCase,
    UnassignEmployeeFromCompanyUseCase,
    ResolveEmployerCompanyUseCase,
    CompanyEmailService,
  ],
})
export class CompanyModule {}
