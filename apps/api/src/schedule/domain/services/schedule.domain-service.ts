import { Injectable } from '@nestjs/common';
import {
  ScheduleType,
  RecurrencePattern,
  RecurrenceConfig,
  ScheduleOccurrence,
  ScheduleValidationResult,
  SlotGenerationResult,
} from '../types/schedule.types';
import { Schedule } from '../entities/schedule.entity';

@Injectable()
export class ScheduleDomainService {
  validateScheduleData(
    type: ScheduleType,
    startDate?: Date,
    endDate?: Date,
    occurrences?: ScheduleOccurrence[],
    recurrencePattern?: RecurrencePattern,
    recurrenceStart?: Date,
    recurrenceEnd?: Date,
    recurrenceConfig?: RecurrenceConfig,
  ): ScheduleValidationResult {
    const errors: string[] = [];

    // Validate based on schedule type
    switch (type) {
      case ScheduleType.single:
        if (!startDate || !endDate) {
          errors.push('Single schedule requires both start and end dates');
        } else if (startDate >= endDate) {
          errors.push('Start date must be before end date');
        }
        break;

      case ScheduleType.multiple:
        if (!occurrences || occurrences.length === 0) {
          errors.push('Multiple schedule requires at least one occurrence');
        } else {
          occurrences.forEach((occurrence, index) => {
            if (occurrence.startDate >= occurrence.endDate) {
              errors.push(
                `Occurrence ${index + 1}: start date must be before end date`,
              );
            }
          });

          // Check for overlapping occurrences
          for (let i = 0; i < occurrences.length; i++) {
            for (let j = i + 1; j < occurrences.length; j++) {
              if (this.isOverlapping(occurrences[i], occurrences[j])) {
                errors.push(
                  `Occurrences ${i + 1} and ${j + 1} are overlapping`,
                );
              }
            }
          }
        }
        break;

      case ScheduleType.recurring:
        if (!recurrencePattern) {
          errors.push('Recurring schedule requires a recurrence pattern');
        }
        if (!recurrenceStart || !recurrenceEnd) {
          errors.push('Recurring schedule requires both start and end dates');
        } else if (recurrenceStart >= recurrenceEnd) {
          errors.push('Recurrence start date must be before end date');
        }
        if (!recurrenceConfig) {
          errors.push('Recurring schedule requires recurrence configuration');
        } else {
          const configErrors = this.validateRecurrenceConfig(
            recurrencePattern!,
            recurrenceConfig,
          );
          errors.push(...configErrors);
        }
        break;

      default:
        errors.push('Invalid schedule type');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private validateRecurrenceConfig(
    pattern: RecurrencePattern,
    config: RecurrenceConfig,
  ): string[] {
    const errors: string[] = [];

    if (!config.startTime || !config.endTime) {
      errors.push('Recurring schedule requires start and end times');
    } else if (config.startTime >= config.endTime) {
      errors.push('Start time must be before end time');
    }

    switch (pattern) {
      case RecurrencePattern.daily:
        if (config.interval && (config.interval < 1 || config.interval > 365)) {
          errors.push('Daily interval must be between 1 and 365 days');
        }
        break;

      case RecurrencePattern.weekly:
        if (!config.daysOfWeek || config.daysOfWeek.length === 0) {
          errors.push(
            'Weekly recurrence requires at least one day of the week',
          );
        } else if (config.daysOfWeek.some((day) => day < 0 || day > 6)) {
          errors.push(
            'Days of week must be between 0 (Sunday) and 6 (Saturday)',
          );
        }
        break;

      case RecurrencePattern.monthly:
        if (!config.dayOfMonth && !config.weekOfMonth) {
          errors.push(
            'Monthly recurrence requires either day of month or week of month',
          );
        }
        if (
          config.dayOfMonth &&
          (config.dayOfMonth < 1 || config.dayOfMonth > 31)
        ) {
          errors.push('Day of month must be between 1 and 31');
        }
        if (
          config.weekOfMonth &&
          (config.weekOfMonth < -1 ||
            config.weekOfMonth > 4 ||
            config.weekOfMonth === 0)
        ) {
          errors.push('Week of month must be 1-4 or -1 (last week)');
        }
        break;
    }

    return errors;
  }

  generateScheduleSlots(schedule: Schedule): SlotGenerationResult {
    const warnings: string[] = [];
    let slots: ScheduleOccurrence[] = [];

    switch (schedule.type) {
      case ScheduleType.single:
        if (schedule.startDate && schedule.endDate) {
          slots = [
            { startDate: schedule.startDate, endDate: schedule.endDate },
          ];
        }
        break;

      case ScheduleType.multiple:
        if (schedule.occurrences) {
          slots = [...schedule.occurrences];
        }
        break;

      case ScheduleType.recurring:
        if (
          schedule.recurrencePattern &&
          schedule.recurrenceStart &&
          schedule.recurrenceEnd &&
          schedule.recurrenceConfig
        ) {
          slots = this.generateRecurringSlots(
            schedule.recurrencePattern,
            schedule.recurrenceStart,
            schedule.recurrenceEnd,
            schedule.recurrenceConfig,
          );
        }
        break;
    }

    // Filter out past slots and add warnings
    const now = new Date();
    const futureSlots = slots.filter((slot) => {
      if (slot.endDate <= now) {
        warnings.push(
          `Slot from ${slot.startDate.toISOString()} to ${slot.endDate.toISOString()} is in the past and will be skipped`,
        );
        return false;
      }
      return true;
    });

    return {
      slots: futureSlots,
      warnings,
    };
  }

  private generateRecurringSlots(
    pattern: RecurrencePattern,
    start: Date,
    end: Date,
    config: RecurrenceConfig,
  ): ScheduleOccurrence[] {
    const maxSlots = config.maxOccurrences || 1000; // Safety limit
    switch (pattern) {
      case RecurrencePattern.daily:
        return this.generateDailySlots(start, end, config, maxSlots);

      case RecurrencePattern.weekly:
        return this.generateWeeklySlots(start, end, config, maxSlots);

      case RecurrencePattern.monthly:
        return this.generateMonthlySlots(start, end, config, maxSlots);

      default:
        return [];
    }
  }

  private generateDailySlots(
    start: Date,
    end: Date,
    config: RecurrenceConfig,
    maxSlots: number,
  ): ScheduleOccurrence[] {
    const slots: ScheduleOccurrence[] = [];
    const interval = config.interval || 1;
    const [startHour, startMinute] = (config.startTime || '09:00')
      .split(':')
      .map(Number);
    const [endHour, endMinute] = (config.endTime || '17:00')
      .split(':')
      .map(Number);

    const currentDate = new Date(start);
    let slotCount = 0;

    while (currentDate <= end && slotCount < maxSlots) {
      const slotStart = new Date(currentDate);
      slotStart.setHours(startHour, startMinute, 0, 0);

      const slotEnd = new Date(currentDate);
      slotEnd.setHours(endHour, endMinute, 0, 0);

      if (slotStart <= end) {
        slots.push({ startDate: slotStart, endDate: slotEnd });
        slotCount++;
      }

      currentDate.setDate(currentDate.getDate() + interval);
    }

    return slots;
  }

  private generateWeeklySlots(
    start: Date,
    end: Date,
    config: RecurrenceConfig,
    maxSlots: number,
  ): ScheduleOccurrence[] {
    const slots: ScheduleOccurrence[] = [];
    const daysOfWeek = config.daysOfWeek || [];
    const [startHour, startMinute] = (config.startTime || '09:00')
      .split(':')
      .map(Number);
    const [endHour, endMinute] = (config.endTime || '17:00')
      .split(':')
      .map(Number);

    const currentDate = new Date(start);
    let slotCount = 0;

    // Start from the beginning of the week
    currentDate.setDate(currentDate.getDate() - currentDate.getDay());

    while (currentDate <= end && slotCount < maxSlots) {
      for (const dayOfWeek of daysOfWeek) {
        const slotDate = new Date(currentDate);
        slotDate.setDate(currentDate.getDate() + dayOfWeek);

        if (slotDate >= start && slotDate <= end) {
          const slotStart = new Date(slotDate);
          slotStart.setHours(startHour, startMinute, 0, 0);

          const slotEnd = new Date(slotDate);
          slotEnd.setHours(endHour, endMinute, 0, 0);

          slots.push({ startDate: slotStart, endDate: slotEnd });
          slotCount++;

          if (slotCount >= maxSlots) break;
        }
      }

      // Move to next week
      currentDate.setDate(currentDate.getDate() + 7);
    }

    return slots.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }

  private generateMonthlySlots(
    start: Date,
    end: Date,
    config: RecurrenceConfig,
    maxSlots: number,
  ): ScheduleOccurrence[] {
    const slots: ScheduleOccurrence[] = [];
    const [startHour, startMinute] = (config.startTime || '09:00')
      .split(':')
      .map(Number);
    const [endHour, endMinute] = (config.endTime || '17:00')
      .split(':')
      .map(Number);

    const currentDate = new Date(start.getFullYear(), start.getMonth(), 1);
    let slotCount = 0;

    while (currentDate <= end && slotCount < maxSlots) {
      let slotDate: Date | null = null;

      if (config.dayOfMonth) {
        // Specific day of month
        slotDate = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          config.dayOfMonth,
        );

        // Handle months with fewer days
        if (slotDate.getMonth() !== currentDate.getMonth()) {
          slotDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            0,
          ); // Last day of month
        }
      } else if (config.weekOfMonth && config.dayOfWeek !== undefined) {
        // Specific weekday of month (e.g., 2nd Tuesday)
        slotDate = this.getNthWeekdayOfMonth(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          config.dayOfWeek,
          config.weekOfMonth,
        );
      }

      if (slotDate && slotDate >= start && slotDate <= end) {
        const slotStart = new Date(slotDate);
        slotStart.setHours(startHour, startMinute, 0, 0);

        const slotEnd = new Date(slotDate);
        slotEnd.setHours(endHour, endMinute, 0, 0);

        slots.push({ startDate: slotStart, endDate: slotEnd });
        slotCount++;
      }

      // Move to next month
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return slots;
  }

  private getNthWeekdayOfMonth(
    year: number,
    month: number,
    dayOfWeek: number,
    weekOfMonth: number,
  ): Date | null {
    const firstDay = new Date(year, month, 1);
    const firstWeekday = firstDay.getDay();

    let targetDate: Date;

    if (weekOfMonth === -1) {
      // Last occurrence of the weekday in the month
      const lastDay = new Date(year, month + 1, 0);
      const lastWeekday = lastDay.getDay();
      const daysBack = (lastWeekday - dayOfWeek + 7) % 7;
      targetDate = new Date(year, month, lastDay.getDate() - daysBack);
    } else {
      // Nth occurrence of the weekday
      const daysFromFirst = (dayOfWeek - firstWeekday + 7) % 7;
      const targetDay = 1 + daysFromFirst + (weekOfMonth - 1) * 7;
      targetDate = new Date(year, month, targetDay);

      // Check if the date is still in the same month
      if (targetDate.getMonth() !== month) {
        return null;
      }
    }

    return targetDate;
  }

  private isOverlapping(
    occurrence1: ScheduleOccurrence,
    occurrence2: ScheduleOccurrence,
  ): boolean {
    return (
      occurrence1.startDate < occurrence2.endDate &&
      occurrence1.endDate > occurrence2.startDate
    );
  }

  canModifySchedule(
    schedule: Schedule,
    hasSoldItems: boolean,
  ): { canModify: boolean; reason?: string } {
    if (hasSoldItems) {
      return {
        canModify: false,
        reason:
          'Cannot modify schedule with sold items. Create a new schedule instead.',
      };
    }

    return { canModify: true };
  }

  canDeleteSchedule(
    schedule: Schedule,
    hasSoldItems: boolean,
  ): { canDelete: boolean; reason?: string } {
    if (hasSoldItems) {
      return {
        canDelete: false,
        reason: 'Cannot delete schedule with sold items.',
      };
    }

    return { canDelete: true };
  }
}
