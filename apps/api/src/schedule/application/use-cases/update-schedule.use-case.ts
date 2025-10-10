import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleSlotRepositoryInterface } from '@/schedule/domain/interfaces/schedule-slot.repository-interface';
import { ScheduleDomainService } from '@/schedule/domain/services/schedule.domain-service';
import {
  ScheduleType,
  RecurrencePattern,
  RecurrenceConfig,
  ScheduleOccurrence,
} from '@/schedule/domain/types/schedule.types';
import { UpdateScheduleResponse } from '../types/schedule.types';

export interface UpdateScheduleData {
  name?: string;
  description?: string;

  // Single occurrence
  startDate?: Date;
  endDate?: Date;

  // Multiple occurrences
  occurrences?: ScheduleOccurrence[];

  // Recurring pattern
  recurrencePattern?: RecurrencePattern;
  recurrenceStart?: Date;
  recurrenceEnd?: Date;
  recurrenceConfig?: RecurrenceConfig;
}

@Injectable()
export class UpdateScheduleUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly scheduleSlotRepository: ScheduleSlotRepositoryInterface,
    private readonly scheduleDomainService: ScheduleDomainService,
  ) {}

  async execute(
    scheduleId: string,
    data: UpdateScheduleData,
  ): Promise<UpdateScheduleResponse> {
    // Check if schedule exists and get sold items status
    const { schedule: existingSchedule, hasSoldItems } =
      await this.scheduleRepository.findWithSoldItems(scheduleId);

    if (!existingSchedule) {
      throw new NotFoundException('Schedule not found');
    }

    // Check if schedule can be modified
    const modificationCheck = this.scheduleDomainService.canModifySchedule(
      existingSchedule,
      hasSoldItems,
    );
    if (!modificationCheck.canModify) {
      throw new ForbiddenException(modificationCheck.reason);
    }

    // Validate updated schedule data
    const validation = this.scheduleDomainService.validateScheduleData(
      existingSchedule.type,
      data.startDate ?? existingSchedule.startDate,
      data.endDate ?? existingSchedule.endDate,
      data.occurrences ?? existingSchedule.occurrences,
      data.recurrencePattern ?? existingSchedule.recurrencePattern,
      data.recurrenceStart ?? existingSchedule.recurrenceStart,
      data.recurrenceEnd ?? existingSchedule.recurrenceEnd,
      data.recurrenceConfig ?? existingSchedule.recurrenceConfig,
    );

    if (!validation.isValid) {
      throw new BadRequestException(
        `Invalid schedule data: ${validation.errors.join(', ')}`,
      );
    }

    // Update the schedule
    const updatedSchedule = await this.scheduleRepository.update(scheduleId, {
      name: data.name,
      description: data.description,
      startDate: data.startDate,
      endDate: data.endDate,
      occurrences: data.occurrences,
      recurrencePattern: data.recurrencePattern,
      recurrenceStart: data.recurrenceStart,
      recurrenceEnd: data.recurrenceEnd,
      recurrenceConfig: data.recurrenceConfig,
    });

    // Regenerate schedule slots if timing data changed
    const timingChanged =
      data.startDate !== undefined ||
      data.endDate !== undefined ||
      data.occurrences !== undefined ||
      data.recurrencePattern !== undefined ||
      data.recurrenceStart !== undefined ||
      data.recurrenceEnd !== undefined ||
      data.recurrenceConfig !== undefined;

    let savedSlots =
      await this.scheduleSlotRepository.findByScheduleId(scheduleId);

    if (timingChanged) {
      // Delete existing slots and regenerate
      await this.scheduleSlotRepository.deleteByScheduleId(scheduleId);

      const slotGeneration =
        this.scheduleDomainService.generateScheduleSlots(updatedSchedule);

      const slotCreateData = slotGeneration.slots.map((slot) => ({
        scheduleId: updatedSchedule.id,
        startDate: slot.startDate,
        endDate: slot.endDate,
      }));

      savedSlots = await this.scheduleSlotRepository.createMany(slotCreateData);
    }

    return {
      message: 'Schedule updated successfully',
      schedule: updatedSchedule,
      slots: savedSlots,
    };
  }
}
