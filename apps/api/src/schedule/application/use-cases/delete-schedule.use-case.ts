import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleSlotRepositoryInterface } from '@/schedule/domain/interfaces/schedule-slot.repository-interface';
import { ScheduleDomainService } from '@/schedule/domain/services/schedule.domain-service';
import { DeleteScheduleResponse } from '../types/schedule.types';

@Injectable()
export class DeleteScheduleUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly scheduleSlotRepository: ScheduleSlotRepositoryInterface,
    private readonly scheduleDomainService: ScheduleDomainService,
  ) {}

  async execute(scheduleId: string): Promise<DeleteScheduleResponse> {
    // Check if schedule exists and get sold items status
    const { schedule, hasSoldItems } =
      await this.scheduleRepository.findWithSoldItems(scheduleId);

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    // Check if schedule can be deleted
    const deletionCheck = this.scheduleDomainService.canDeleteSchedule(
      schedule,
      hasSoldItems,
    );
    if (!deletionCheck.canDelete) {
      throw new ForbiddenException(deletionCheck.reason);
    }

    // Delete schedule slots first (cascade should handle this, but being explicit)
    await this.scheduleSlotRepository.deleteByScheduleId(scheduleId);

    // Delete the schedule
    await this.scheduleRepository.delete(scheduleId);

    return {
      message: 'Schedule deleted successfully',
    };
  }
}
