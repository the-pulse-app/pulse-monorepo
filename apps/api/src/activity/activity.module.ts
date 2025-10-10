import { Module } from '@nestjs/common';
import { ActivityController } from '@/activity/presentation/controllers/activity.api.controller';
import { ActivityAdminController } from '@/activity/presentation/controllers/activity.admin.controller';
import { CreateActivityUseCase } from '@/activity/application/use-cases/create-activity.use-case';
import { FindActivityUseCase } from '@/activity/application/use-cases/find-activity.use-case';
import { UpdateActivityUseCase } from '@/activity/application/use-cases/update-activity.use-case';
import { DeleteActivityUseCase } from '@/activity/application/use-cases/delete-activity.use-case';
import { ActivityDomainService } from '@/activity/domain/services/activity.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { ActivityPrismaRepository } from '@/activity/infrastructure/persistence/prisma/repositories/activity-prisma.repository';
import { PrismaModule } from '@/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { ScheduleModule } from '@/schedule/schedule.module';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule, ScheduleModule],
  controllers: [ActivityController, ActivityAdminController],
  providers: [
    // Use Cases
    CreateActivityUseCase,
    FindActivityUseCase,
    UpdateActivityUseCase,
    DeleteActivityUseCase,
    // Domain Services
    ActivityDomainService,
    // Infrastructure
    {
      provide: ActivityRepositoryInterface,
      useClass: ActivityPrismaRepository,
    },
  ],
  exports: [ActivityDomainService, ActivityRepositoryInterface],
})
export class ActivityModule {}
