import { Module } from '@nestjs/common';
import { PrismaModule } from '@/prisma/prisma.module';

// Domain
import { ScheduleDomainService } from './domain/services/schedule.domain-service';

// Infrastructure
import { SchedulePrismaRepository } from './infrastructure/persistence/prisma/repositories/schedule-prisma.repository';
import { ScheduleSlotPrismaRepository } from './infrastructure/persistence/prisma/repositories/schedule-slot-prisma.repository';
import { ScheduleRepositoryInterface } from './domain/interfaces/schedule.repository-interface';
import { ScheduleSlotRepositoryInterface } from './domain/interfaces/schedule-slot.repository-interface';

// Application
import { CreateScheduleUseCase } from './application/use-cases/create-schedule.use-case';
import { UpdateScheduleUseCase } from './application/use-cases/update-schedule.use-case';
import { DeleteScheduleUseCase } from './application/use-cases/delete-schedule.use-case';
import { FindScheduleUseCase } from './application/use-cases/find-schedule.use-case';

// Presentation
import { ScheduleAdminController } from './presentation/controllers/schedule.admin.controller';
import { SupabaseService } from '@/supabase/supabase.service';

@Module({
  imports: [PrismaModule],
  controllers: [ScheduleAdminController],
  providers: [
    // Domain Services
    ScheduleDomainService,
    SupabaseService,

    // Repositories
    {
      provide: ScheduleRepositoryInterface,
      useClass: SchedulePrismaRepository,
    },
    {
      provide: ScheduleSlotRepositoryInterface,
      useClass: ScheduleSlotPrismaRepository,
    },

    // Use Cases
    CreateScheduleUseCase,
    UpdateScheduleUseCase,
    DeleteScheduleUseCase,
    FindScheduleUseCase,
  ],
  exports: [
    ScheduleDomainService,
    ScheduleRepositoryInterface,
    ScheduleSlotRepositoryInterface,
    CreateScheduleUseCase,
    UpdateScheduleUseCase,
    DeleteScheduleUseCase,
    FindScheduleUseCase,
  ],
})
export class ScheduleModule {}
