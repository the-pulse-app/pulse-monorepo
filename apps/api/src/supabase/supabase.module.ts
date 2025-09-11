import { Module } from '@nestjs/common';
import { SupabaseService } from './supabase.service';
import { ConfigModule } from '@nestjs/config';
import { GetUserProfilesUseCase } from '@/profile/application/use-cases/get-user-profiles.use-case';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { ProfilePrismaRepository } from '@/profile/infrastructure/persistence/prisma/repositories/profile-prisma.repository';

@Module({
  imports: [ConfigModule],
  providers: [
    SupabaseService,
    GetUserProfilesUseCase,
    {
      provide: ProfileRepositoryInterface,
      useClass: ProfilePrismaRepository,
    },
  ],
  exports: [SupabaseService],
})
export class SupabaseModule {}
