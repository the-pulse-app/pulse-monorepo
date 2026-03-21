import { Module } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyPrismaRepository } from '@/company/infrastructure/persistence/prisma/repositories/company-prisma.repository';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { CreateCompanyUseCase } from '@/company/application/use-cases/create-company.use-case';
import { FindCompanyUseCase } from '@/company/application/use-cases/find-company.use-case';
import { FindAllCompaniesUseCase } from '@/company/application/use-cases/find-all-companies.use-case';
import { UpdateCompanyUseCase } from '@/company/application/use-cases/update-company.use-case';
import { DeleteCompanyUseCase } from '@/company/application/use-cases/delete-company.use-case';
import { AssignEmployerToCompanyUseCase } from '@/company/application/use-cases/assign-employer-to-company.use-case';
import { AssignEmployeeToCompanyUseCase } from '@/company/application/use-cases/assign-employee-to-company.use-case';
import { UnassignEmployeeFromCompanyUseCase } from '@/company/application/use-cases/unassign-employee-from-company.use-case';
import { PrismaModule } from '@/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { CompanyAdminController } from '@/company/presentation/controllers/company.admin.controller';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule],
  controllers: [CompanyAdminController],
  providers: [
    CompanyDomainService,
    CreateCompanyUseCase,
    FindCompanyUseCase,
    FindAllCompaniesUseCase,
    UpdateCompanyUseCase,
    DeleteCompanyUseCase,
    AssignEmployerToCompanyUseCase,
    AssignEmployeeToCompanyUseCase,
    UnassignEmployeeFromCompanyUseCase,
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
    AssignEmployerToCompanyUseCase,
    AssignEmployeeToCompanyUseCase,
    UnassignEmployeeFromCompanyUseCase,
  ],
})
export class CompanyModule {}
