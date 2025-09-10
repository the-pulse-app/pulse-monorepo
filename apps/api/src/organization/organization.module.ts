import { Module } from '@nestjs/common';
import { OrganizationController } from './presentation/controllers/organization.admin.controller';
import { CreateOrganizationUseCase } from './application/use-cases/create-organization.use-case';
import { FindOrganizationUseCase } from './application/use-cases/find-organization.use-case';
import { UpdateOrganizationUseCase } from './application/use-cases/update-organization.use-case';
import { OrganizationDomainService } from './domain/services/organization.domain-service';
import { OrganizationRepositoryInterface } from './domain/interfaces/organization.repository-interface';
import { OrganizationPrismaRepository } from './infrastructure/persistence/prisma/repositories/organization-prisma.repository';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { SupabaseModule } from '../supabase/supabase.module';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule],
  controllers: [OrganizationController],
  providers: [
    // Use Cases
    CreateOrganizationUseCase,
    FindOrganizationUseCase,
    UpdateOrganizationUseCase,
    // Domain Services
    OrganizationDomainService,
    // Infrastructure
    {
      provide: OrganizationRepositoryInterface,
      useClass: OrganizationPrismaRepository,
    },
  ],
  exports: [
    OrganizationDomainService,
    OrganizationRepositoryInterface,
    CreateOrganizationUseCase,
    FindOrganizationUseCase,
    UpdateOrganizationUseCase,
  ],
})
export class OrganizationModule {}
