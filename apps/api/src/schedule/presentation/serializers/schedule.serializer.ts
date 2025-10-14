import {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
  CreateScheduleResponseDto,
  UpdateScheduleResponseDto,
  DeleteScheduleResponseDto,
  ScheduleListResponseDto,
} from '../dtos/schedule-response.dto';
import { Schedule } from '@/schedule/domain/entities/schedule.entity';
import { ScheduleSlot } from '@/schedule/domain/entities/schedule-slot.entity';
import {
  CreateScheduleResponse,
  UpdateScheduleResponse,
  DeleteScheduleResponse,
} from '@/schedule/application/types/schedule.types';
import { ScheduleWithSlots } from '@/schedule/application/use-cases/find-schedule.use-case';

export class ScheduleSerializer {
  static toResponseDto(
    schedule: Schedule,
    slots?: ScheduleSlot[],
  ): ScheduleResponseDto {
    return {
      id: schedule.id,
      activityId: schedule.activityId,
      type: schedule.type,
      name: schedule.name || null,
      description: schedule.description || null,
      startDate: schedule.startDate || null,
      endDate: schedule.endDate || null,
      occurrences: schedule.occurrences || null,
      recurrencePattern: schedule.recurrencePattern || null,
      recurrenceStart: schedule.recurrenceStart || null,
      recurrenceEnd: schedule.recurrenceEnd || null,
      recurrenceConfig: schedule.recurrenceConfig || null,
      createdAt: schedule.createdAt!,
      updatedAt: schedule.updatedAt!,
      slots: slots
        ? slots.map((slot) => this.toSlotResponseDto(slot))
        : undefined,
    };
  }

  static toSlotResponseDto(slot: ScheduleSlot): ScheduleSlotResponseDto {
    return {
      id: slot.id,
      scheduleId: slot.scheduleId,
      startDate: slot.startDate,
      endDate: slot.endDate,
      maxOccupancy: slot.maxOccupancy,
      availableOccupancy: slot.availableOccupancy,
      isActive: slot.isActive,
      createdAt: slot.createdAt!,
      updatedAt: slot.updatedAt!,
    };
  }

  static toCreateResponseDto(
    response: CreateScheduleResponse,
  ): CreateScheduleResponseDto {
    return {
      message: response.message,
      schedule: this.toResponseDto(response.schedule),
      slots: response.slots.map((slot) => this.toSlotResponseDto(slot)),
    };
  }

  static toUpdateResponseDto(
    response: UpdateScheduleResponse,
  ): UpdateScheduleResponseDto {
    return {
      message: response.message,
      schedule: this.toResponseDto(response.schedule),
      slots: response.slots.map((slot) => this.toSlotResponseDto(slot)),
    };
  }

  static toDeleteResponseDto(
    response: DeleteScheduleResponse,
  ): DeleteScheduleResponseDto {
    return {
      message: response.message,
    };
  }

  static toScheduleWithSlotsResponseDto(
    scheduleWithSlots: ScheduleWithSlots,
  ): ScheduleResponseDto {
    return this.toResponseDto(
      scheduleWithSlots.schedule,
      scheduleWithSlots.slots,
    );
  }

  static toListResponseDto(
    schedulesWithSlots: ScheduleWithSlots[],
  ): ScheduleListResponseDto {
    return {
      schedules: schedulesWithSlots.map((item) =>
        this.toScheduleWithSlotsResponseDto(item),
      ),
      total: schedulesWithSlots.length,
    };
  }
}
