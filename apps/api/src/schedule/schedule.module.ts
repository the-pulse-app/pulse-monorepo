import { Module } from '@nestjs/common';
import { PrismaModule } from '@/prisma/prisma.module';

// Domain
import { ScheduleDomainService } from './domain/services/schedule.domain-service';

// Infrastructure
import { SchedulePrismaRepository } from './infrastructure/persistence/prisma/repositories/schedule-prisma.repository';
import { ScheduleRepositoryInterface } from './domain/interfaces/schedule.repository-interface';

// Application
import { CreateScheduleUseCase } from './application/use-cases/create-schedule.use-case';
import { UpdateScheduleUseCase } from './application/use-cases/update-schedule.use-case';
import { DeleteScheduleUseCase } from './application/use-cases/delete-schedule.use-case';
import { FindScheduleUseCase } from './application/use-cases/find-schedule.use-case';
import { UpdateScheduleSlotUseCase } from './application/use-cases/update-schedule-slot.use-case';
import { DeleteScheduleSlotUseCase } from './application/use-cases/delete-schedule-slot.use-case';

// Presentation
import { ScheduleAdminController } from './presentation/controllers/schedule.admin.controller';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule],
  controllers: [ScheduleAdminController],
  providers: [
    // Domain Services
    ScheduleDomainService,

    // Repositories
    {
      provide: ScheduleRepositoryInterface,
      useClass: SchedulePrismaRepository,
    },
    // Use Cases
    CreateScheduleUseCase,
    UpdateScheduleUseCase,
    DeleteScheduleUseCase,
    FindScheduleUseCase,
    UpdateScheduleSlotUseCase,
    DeleteScheduleSlotUseCase,
  ],
  exports: [
    ScheduleDomainService,
    ScheduleRepositoryInterface,
    CreateScheduleUseCase,
    UpdateScheduleUseCase,
    DeleteScheduleUseCase,
    FindScheduleUseCase,
    UpdateScheduleSlotUseCase,
    DeleteScheduleSlotUseCase,
  ],
})
export class ScheduleModule {}
