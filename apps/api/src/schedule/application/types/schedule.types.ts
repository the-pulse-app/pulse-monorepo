import { Schedule } from '@/schedule/domain/entities/schedule.entity';
import { ScheduleSlot } from '@/schedule/domain/entities/schedule-slot.entity';

export interface CreateScheduleResponse {
  message: string;
  schedule: Schedule;
  slots: ScheduleSlot[];
}

export interface UpdateScheduleResponse {
  message: string;
  schedule: Schedule;
  slots: ScheduleSlot[];
}

export interface DeleteScheduleResponse {
  message: string;
}

export interface GenerateSlotsResponse {
  message: string;
  slots: ScheduleSlot[];
  warnings: string[];
}
