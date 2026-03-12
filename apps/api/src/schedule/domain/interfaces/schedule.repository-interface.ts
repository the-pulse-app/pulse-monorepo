import { Schedule } from '../entities/schedule.entity';
import { ScheduleType, RecurrencePattern } from '@prisma/client';
import { ScheduleSlot } from '../entities/schedule-slot.entity';

export interface ScheduleCreateData {
  activityId: string;
  type: ScheduleType;
  name?: string;
  description?: string;
  occurrences?: any; // JSON data
  recurrencePattern?: RecurrencePattern;
  recurrenceStart?: Date;
  recurrenceEnd?: Date;
  recurrenceConfig?: any; // JSON data
  startDate?: Date;
  endDate?: Date;
}

export interface ScheduleUpdateData {
  type?: ScheduleType;
  name?: string;
  description?: string;
  occurrences?: any | null; // JSON data
  recurrencePattern?: RecurrencePattern | null;
  recurrenceStart?: Date | null;
  recurrenceEnd?: Date | null;
  recurrenceConfig?: any | null; // JSON data
  startDate?: Date | null;
  endDate?: Date | null;
}

export interface ScheduleSlotUpdateData {
  isActive?: boolean;
  maxOccupancy?: number;
  availableOccupancy?: number;
}

export abstract class ScheduleRepositoryInterface {
  abstract findById(id: string): Promise<Schedule | null>;
  abstract findByActivityId(activityId: string): Promise<Schedule[]>;
  abstract create(data: ScheduleCreateData): Promise<Schedule>;
  abstract update(id: string, data: ScheduleUpdateData): Promise<Schedule>;
  abstract delete(id: string): Promise<void>;
  abstract findWithSoldItems(
    id: string,
  ): Promise<{ schedule: Schedule; hasSoldItems: boolean }>;
  abstract findScheduleSlotsByIds(ids: string[]): Promise<ScheduleSlot[]>;
  abstract findSlotsByScheduleId(scheduleId: string): Promise<ScheduleSlot[]>;
  abstract createSlots(data: ScheduleSlotCreateData[]): Promise<ScheduleSlot[]>;
  abstract deleteSlotsByScheduleId(scheduleId: string): Promise<void>;
  abstract findSlotById(slotId: string): Promise<ScheduleSlot | null>;
  abstract updateSlot(
    slotId: string,
    data: ScheduleSlotUpdateData,
  ): Promise<ScheduleSlot>;
  abstract deleteSlot(slotId: string): Promise<void>;
  abstract findSlotWithOrderItems(
    slotId: string,
  ): Promise<{ slot: ScheduleSlot; hasOrderItems: boolean }>;
}

export interface ScheduleSlotCreateData {
  scheduleId: string;
  startDate: Date;
  endDate: Date;
  maxOccupancy: number;
  availableOccupancy?: number;
  isActive?: boolean;
}
