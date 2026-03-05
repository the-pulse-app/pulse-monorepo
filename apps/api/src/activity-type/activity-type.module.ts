import { Module } from '@nestjs/common';
import { ActivityTypeAdminController } from './presentation/controllers/activity-type.admin.controller';
import { ActivityTypeController } from './presentation/controllers/activity-type.api.controller';
import { CreateActivityTypeUseCase } from './application/use-cases/create-activity-type.use-case';
import { FindActivityTypeUseCase } from './application/use-cases/find-activity-type.use-case';
import { UpdateActivityTypeUseCase } from './application/use-cases/update-activity-type.use-case';
import { DeleteActivityTypeUseCase } from './application/use-cases/delete-activity-type.use-case';
import { ActivityTypeDomainService } from './domain/services/activity-type.domain-service';
import { ActivityTypeRepositoryInterface } from './domain/interfaces/activity-type.repository-interface';
import { ActivityTypePrismaRepository } from './infrastructure/persistence/prisma/repositories/activity-type-prisma.repository';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule],
  controllers: [ActivityTypeAdminController, ActivityTypeController],
  providers: [
    // Use Cases
    CreateActivityTypeUseCase,
    FindActivityTypeUseCase,
    UpdateActivityTypeUseCase,
    DeleteActivityTypeUseCase,
    // Domain Services
    ActivityTypeDomainService,
    // Infrastructure - no more mapper needed!
    {
      provide: ActivityTypeRepositoryInterface,
      useClass: ActivityTypePrismaRepository,
    },
  ],
  exports: [ActivityTypeDomainService, ActivityTypeRepositoryInterface],
})
export class ActivityTypeModule {}
