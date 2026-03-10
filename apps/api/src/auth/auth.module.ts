import { Module } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { MPOAuthController } from './mp-oauth.controller';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { PrismaModule } from '../prisma/prisma.module';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { NonProductionGuard } from './guards/non-production.guard';
import { MPOAuthService } from './mp-oauth.service';
import { AccountPrismaRepository } from '../accounts/infrastructure/persistence/prisma/repositories/account-prisma.repository';
import { ProfilePrismaRepository } from '@/profile/infrastructure/persistence/prisma/repositories/profile-prisma.repository';
import { OrganizationPrismaRepository } from '@/organization/infrastructure/persistence/prisma/repositories/organization-prisma.repository';
import { ImpersonationService } from './impersonation.service';
import { AccessContextService } from './access-context.service';

@Module({
  providers: [
    AuthService,
    SupabaseAuthGuard,
    RolesGuard,
    NonProductionGuard,
    Reflector,
    MPOAuthService,
    ImpersonationService,
    AccessContextService,
    {
      provide: 'AccountRepositoryInterface',
      useClass: AccountPrismaRepository,
    },
    {
      provide: 'ProfileRepositoryInterface',
      useClass: ProfilePrismaRepository,
    },
    {
      provide: 'OrganizationRepositoryInterface',
      useClass: OrganizationPrismaRepository,
    },
  ],
  controllers: [AuthController, MPOAuthController],
  imports: [SupabaseModule, PrismaModule],
  exports: [
    AuthService,
    SupabaseAuthGuard,
    RolesGuard,
    MPOAuthService,
    ImpersonationService,
    AccessContextService,
    'AccountRepositoryInterface',
  ],
})
export class AuthModule {}
