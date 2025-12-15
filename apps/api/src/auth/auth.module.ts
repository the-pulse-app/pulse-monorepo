import { Module } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { MPOAuthController } from './mp-oauth.controller';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { PrismaModule } from '../prisma/prisma.module';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { MPOAuthService } from './mp-oauth.service';
import { AccountRepositoryInterface } from '@/accounts/domain/interfaces/account.repository-interface';
import { AccountPrismaRepository } from '../accounts/infrastructure/persistence/prisma/repositories/account-prisma.repository';
import { ProfilePrismaRepository } from '@/profile/infrastructure/persistence/prisma/repositories/profile-prisma.repository';

@Module({
  providers: [
    AuthService,
    SupabaseAuthGuard,
    RolesGuard,
    Reflector,
    MPOAuthService,
    {
      provide: 'AccountRepositoryInterface',
      useClass: AccountPrismaRepository,
    },
    {
      provide: 'ProfileRepositoryInterface',
      useClass: ProfilePrismaRepository,
    },
  ],
  controllers: [AuthController, MPOAuthController],
  imports: [SupabaseModule, PrismaModule],
  exports: [
    AuthService,
    SupabaseAuthGuard,
    RolesGuard,
    MPOAuthService,
    'AccountRepositoryInterface',
  ],
})
export class AuthModule {}
