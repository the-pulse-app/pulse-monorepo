import { Schedule } from '../entities/schedule.entity';
import { ScheduleType, RecurrencePattern } from '@prisma/client';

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

export abstract class ScheduleRepositoryInterface {
  abstract findById(id: string): Promise<Schedule | null>;
  abstract findByActivityId(activityId: string): Promise<Schedule[]>;
  abstract create(data: ScheduleCreateData): Promise<Schedule>;
  abstract update(id: string, data: ScheduleUpdateData): Promise<Schedule>;
  abstract delete(id: string): Promise<void>;
  abstract findWithSoldItems(
    id: string,
  ): Promise<{ schedule: Schedule; hasSoldItems: boolean }>;
}
