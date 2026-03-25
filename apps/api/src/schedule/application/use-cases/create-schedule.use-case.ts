import {
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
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
import { parseISO } from 'date-fns';

export interface CreateScheduleData {
  activityId: string;
  type: ScheduleType;
  name?: string;
  description?: string;

  // Multiple occurrences
  occurrences?: Array<{
    startDate: string;
    endDate: string;
    maxOccupancy: number;
  }>;

  // Recurring pattern
  recurrencePattern?: RecurrencePattern;
  recurrenceStart?: string;
  recurrenceEnd?: string;
  recurrenceConfig?: any; // Will contain string dates that need parsing
}

@Injectable()
export class CreateScheduleUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly scheduleDomainService: ScheduleDomainService,
  ) {}

  async execute(data: CreateScheduleData): Promise<CreateScheduleResponse> {
    const existingSchedules = await this.scheduleRepository.findByActivityId(
      data.activityId,
    );
    if (existingSchedules.length > 0) {
      throw new ConflictException(
        'Esta actividad ya tiene un horario configurado',
      );
    }

    // Parse ISO string dates to Date objects using date-fns
    const parsedOccurrences = data.occurrences?.map((occ) => ({
      startDate: parseISO(occ.startDate),
      endDate: parseISO(occ.endDate),
      maxOccupancy: occ.maxOccupancy,
    }));

    const parsedRecurrenceStart = data.recurrenceStart
      ? parseISO(data.recurrenceStart)
      : undefined;
    const parsedRecurrenceEnd = data.recurrenceEnd
      ? parseISO(data.recurrenceEnd)
      : undefined;

    // Parse dates in recurrenceConfig if present
    const parsedRecurrenceConfig = data.recurrenceConfig
      ? {
          ...data.recurrenceConfig,
          endDate: data.recurrenceConfig.endDate
            ? parseISO(data.recurrenceConfig.endDate)
            : undefined,
        }
      : undefined;

    // Validate schedule data
    const validation = this.scheduleDomainService.validateScheduleData(
      data.type,
      parsedOccurrences,
      data.recurrencePattern,
      parsedRecurrenceStart,
      parsedRecurrenceEnd,
      parsedRecurrenceConfig,
    );

    if (!validation.isValid) {
      throw new BadRequestException(
        `Los datos del horario no son válidos: ${validation.errors.join(', ')}`,
      );
    }

    // Create the schedule entity
    let schedule: Schedule;

    switch (data.type) {
      case ScheduleType.multiple:
        schedule = Schedule.createMultiple(
          uuid(),
          data.activityId,
          parsedOccurrences!,
          data.name,
          data.description,
        );
        break;

      case ScheduleType.recurring:
        schedule = Schedule.createRecurring(
          uuid(),
          data.activityId,
          data.recurrencePattern!,
          parsedRecurrenceStart!,
          parsedRecurrenceEnd!,
          parsedRecurrenceConfig,
          data.name,
          data.description,
        );
        break;

      default:
        throw new BadRequestException('El tipo de horario no es válido');
    }

    const dateRange = schedule.getDateRange();

    // Save the schedule
    const savedSchedule = await this.scheduleRepository.create({
      activityId: schedule.activityId,
      type: schedule.type,
      name: schedule.name,
      description: schedule.description,
      occurrences: schedule.occurrences,
      recurrencePattern: schedule.recurrencePattern,
      recurrenceStart: schedule.recurrenceStart,
      recurrenceEnd: schedule.recurrenceEnd,
      recurrenceConfig: schedule.recurrenceConfig,
      startDate: dateRange?.start,
      endDate: dateRange?.end,
    });

    // Generate and save schedule slots
    const slotGeneration =
      this.scheduleDomainService.generateScheduleSlots(savedSchedule);

    const slotCreateData = slotGeneration.slots.map((slot) => ({
      scheduleId: savedSchedule.id,
      startDate: slot.startDate,
      endDate: slot.endDate,
      maxOccupancy: slot.maxOccupancy || 20, // Default to 20 if not specified
      availableOccupancy: slot.maxOccupancy || 20, // Initially available = max
    }));

    const savedSlots =
      await this.scheduleRepository.createSlots(slotCreateData);

    return {
      message: 'Schedule created successfully',
      schedule: savedSchedule,
      slots: savedSlots,
    };
  }
}
