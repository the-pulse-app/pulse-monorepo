import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleDomainService } from '@/schedule/domain/services/schedule.domain-service';
import {
  RecurrencePattern,
  ScheduleType,
  ScheduleOccurrence,
} from '@/schedule/domain/types/schedule.types';
import { UpdateScheduleResponse } from '../types/schedule.types';
import { parseISO } from 'date-fns';

export interface UpdateScheduleData {
  type?: ScheduleType;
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
export class UpdateScheduleUseCase {
  constructor(
    private readonly scheduleRepository: ScheduleRepositoryInterface,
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
      throw new NotFoundException('No encontramos el horario');
    }

    // Check if schedule can be modified
    const modificationCheck = this.scheduleDomainService.canModifySchedule(
      existingSchedule,
      hasSoldItems,
    );
    if (!modificationCheck.canModify) {
      throw new ForbiddenException(modificationCheck.reason);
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

    const updatedType = data.type ?? existingSchedule.type;
    const updatedOccurrences =
      updatedType === ScheduleType.multiple ? parsedOccurrences : undefined;
    const updatedRecurrencePattern =
      updatedType === ScheduleType.recurring
        ? data.recurrencePattern
        : undefined;
    const updatedRecurrenceStart =
      updatedType === ScheduleType.recurring
        ? parsedRecurrenceStart
        : undefined;
    const updatedRecurrenceEnd =
      updatedType === ScheduleType.recurring ? parsedRecurrenceEnd : undefined;
    const updatedRecurrenceConfig =
      updatedType === ScheduleType.recurring
        ? parsedRecurrenceConfig
        : undefined;

    const { startDate: calculatedStartDate, endDate: calculatedEndDate } =
      this.calculateScheduleRange(
        updatedType,
        updatedOccurrences,
        updatedRecurrenceStart,
        updatedRecurrenceEnd,
      );

    // Validate updated schedule data
    const validation = this.scheduleDomainService.validateScheduleData(
      updatedType,
      updatedOccurrences,
      updatedRecurrencePattern,
      updatedRecurrenceStart,
      updatedRecurrenceEnd,
      updatedRecurrenceConfig,
    );

    if (!validation.isValid) {
      throw new BadRequestException(
        `Los datos del horario no son válidos: ${validation.errors.join(', ')}`,
      );
    }

    // Update the schedule
    const updatedSchedule = await this.scheduleRepository.update(scheduleId, {
      type: updatedType,
      name: data.name,
      description: data.description,
      occurrences:
        updatedType === ScheduleType.multiple ? updatedOccurrences : null,
      recurrencePattern:
        updatedType === ScheduleType.recurring
          ? updatedRecurrencePattern
          : null,
      recurrenceStart:
        updatedType === ScheduleType.recurring ? updatedRecurrenceStart : null,
      recurrenceEnd:
        updatedType === ScheduleType.recurring ? updatedRecurrenceEnd : null,
      recurrenceConfig:
        updatedType === ScheduleType.recurring ? updatedRecurrenceConfig : null,
      startDate: calculatedStartDate ?? null,
      endDate: calculatedEndDate ?? null,
    });

    // Regenerate schedule slots if timing data changed
    const timingChanged =
      data.type !== undefined ||
      data.occurrences !== undefined ||
      data.recurrencePattern !== undefined ||
      data.recurrenceStart !== undefined ||
      data.recurrenceEnd !== undefined ||
      data.recurrenceConfig !== undefined;

    let savedSlots =
      await this.scheduleRepository.findSlotsByScheduleId(scheduleId);

    if (timingChanged) {
      // Delete existing slots and regenerate
      await this.scheduleRepository.deleteSlotsByScheduleId(scheduleId);

      const slotGeneration =
        this.scheduleDomainService.generateScheduleSlots(updatedSchedule);

      const slotCreateData = slotGeneration.slots.map((slot) => ({
        scheduleId: updatedSchedule.id,
        startDate: slot.startDate,
        endDate: slot.endDate,
        maxOccupancy: slot.maxOccupancy || 20, // Default to 20 if not specified
        availableOccupancy: slot.maxOccupancy || 20, // Initially available = max
      }));

      savedSlots = await this.scheduleRepository.createSlots(slotCreateData);
    }

    return {
      message: 'Schedule updated successfully',
      schedule: updatedSchedule,
      slots: savedSlots,
    };
  }

  private calculateScheduleRange(
    type: ScheduleType,
    occurrences?: ScheduleOccurrence[] | null,
    recurrenceStart?: Date,
    recurrenceEnd?: Date,
  ): { startDate?: Date; endDate?: Date } {
    if (
      type === ScheduleType.multiple &&
      occurrences &&
      occurrences.length > 0
    ) {
      const sorted = [...occurrences].sort(
        (a, b) => a.startDate.getTime() - b.startDate.getTime(),
      );

      return {
        startDate: sorted[0].startDate,
        endDate: sorted[sorted.length - 1].endDate,
      };
    }

    if (type === ScheduleType.recurring) {
      return {
        startDate: recurrenceStart,
        endDate: recurrenceEnd,
      };
    }

    return {};
  }
}
