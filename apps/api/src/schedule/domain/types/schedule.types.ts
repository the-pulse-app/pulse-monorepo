import { ScheduleType, RecurrencePattern } from '@prisma/client';

export { ScheduleType, RecurrencePattern };

export interface ScheduleOccurrence {
  startDate: Date;
  endDate: Date;
  maxOccupancy?: number;
}

export interface WeeklyTimeRange {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface RecurrenceConfig {
  // For daily: interval (every N days)
  interval?: number;

  // For weekly: days of week (0 = Sunday, 1 = Monday, etc.)
  daysOfWeek?: number[];
  weeklyTimeRanges?: WeeklyTimeRange[];

  // For monthly: day of month or specific weekday
  dayOfMonth?: number;
  weekOfMonth?: number; // 1st, 2nd, 3rd, 4th, -1 (last)
  dayOfWeek?: number;

  // Time settings
  startTime?: string; // HH:mm format
  endTime?: string; // HH:mm format

  // Limits
  maxOccurrences?: number;
  endDate?: Date;

  // Occupancy
  maxOccupancy?: number;
}

export interface ScheduleValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface ScheduleSlotValidationResult {
  isValid: boolean;
  reason?: string;
}

export interface SlotGenerationResult {
  slots: ScheduleOccurrence[];
  warnings: string[];
}
