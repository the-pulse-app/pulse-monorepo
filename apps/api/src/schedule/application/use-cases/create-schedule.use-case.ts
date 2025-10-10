import { Injectable, BadRequestException } from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleSlotRepositoryInterface } from '@/schedule/domain/interfaces/schedule-slot.repository-interface';
import { ScheduleDomainService } from '@/schedule/domain/services/schedule.domain-service';
import { Schedule } from '@/schedule/domain/entities/schedule.entity';
import {
  ScheduleType,
  RecurrencePattern,
  RecurrenceConfig,
  ScheduleOccurrence,
} from '@/schedule/domain/types/schedule.types';
import { CreateScheduleResponse } from '../types/schedule.types';
import { v4 as uuid } from 'uuid';

export interface CreateScheduleData {
  activityId: string;
  type: ScheduleType;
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
export class CreateScheduleUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly scheduleSlotRepository: ScheduleSlotRepositoryInterface,
    private readonly scheduleDomainService: ScheduleDomainService,
  ) {}

  async execute(data: CreateScheduleData): Promise<CreateScheduleResponse> {
    // Validate schedule data
    const validation = this.scheduleDomainService.validateScheduleData(
      data.type,
      data.startDate,
      data.endDate,
      data.occurrences,
      data.recurrencePattern,
      data.recurrenceStart,
      data.recurrenceEnd,
      data.recurrenceConfig,
    );

    if (!validation.isValid) {
      throw new BadRequestException(
        `Invalid schedule data: ${validation.errors.join(', ')}`,
      );
    }

    // Create the schedule entity
    let schedule: Schedule;

    switch (data.type) {
      case ScheduleType.single:
        schedule = Schedule.createSingle(
          uuid(),
          data.activityId,
          data.startDate!,
          data.endDate!,
          data.name,
          data.description,
        );
        break;

      case ScheduleType.multiple:
        schedule = Schedule.createMultiple(
          uuid(),
          data.activityId,
          data.occurrences!,
          data.name,
          data.description,
        );
        break;

      case ScheduleType.recurring:
        schedule = Schedule.createRecurring(
          uuid(),
          data.activityId,
          data.recurrencePattern!,
          data.recurrenceStart!,
          data.recurrenceEnd!,
          data.recurrenceConfig!,
          data.name,
          data.description,
        );
        break;

      default:
        throw new BadRequestException('Invalid schedule type');
    }

    // Save the schedule
    const savedSchedule = await this.scheduleRepository.create({
      activityId: schedule.activityId,
      type: schedule.type,
      name: schedule.name,
      description: schedule.description,
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      occurrences: schedule.occurrences,
      recurrencePattern: schedule.recurrencePattern,
      recurrenceStart: schedule.recurrenceStart,
      recurrenceEnd: schedule.recurrenceEnd,
      recurrenceConfig: schedule.recurrenceConfig,
    });

    // Generate and save schedule slots
    const slotGeneration =
      this.scheduleDomainService.generateScheduleSlots(savedSchedule);

    const slotCreateData = slotGeneration.slots.map((slot) => ({
      scheduleId: savedSchedule.id,
      startDate: slot.startDate,
      endDate: slot.endDate,
    }));

    const savedSlots =
      await this.scheduleSlotRepository.createMany(slotCreateData);

    return {
      message: 'Schedule created successfully',
      schedule: savedSchedule,
      slots: savedSlots,
    };
  }
}
