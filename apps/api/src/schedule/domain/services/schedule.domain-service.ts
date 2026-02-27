import { Injectable } from '@nestjs/common';
import {
  isBefore,
  isAfter,
  areIntervalsOverlapping,
  addDays,
  addWeeks,
  addMonths,
  startOfWeek,
  setHours,
  setMinutes,
  setSeconds,
  format,
} from 'date-fns';
import {
  ScheduleType,
  RecurrencePattern,
  RecurrenceConfig,
  WeeklyTimeRange,
  ScheduleOccurrence,
  ScheduleValidationResult,
  SlotGenerationResult,
  ScheduleSlotValidationResult,
} from '../types/schedule.types';
import { Schedule } from '../entities/schedule.entity';
import { ScheduleSlot } from '../entities/schedule-slot.entity';
import { OrderItemDto } from '@/order/presentation/dtos/create-order.dto';

@Injectable()
export class ScheduleDomainService {
  validateScheduleData(
    type: ScheduleType,
    occurrences?: ScheduleOccurrence[],
    recurrencePattern?: RecurrencePattern,
    recurrenceStart?: Date,
    recurrenceEnd?: Date,
    recurrenceConfig?: RecurrenceConfig,
  ): ScheduleValidationResult {
    const errors: string[] = [];

    // Validate based on schedule type
    switch (type) {
      case ScheduleType.multiple:
        if (!occurrences || occurrences.length === 0) {
          errors.push('Multiple schedule requires at least one occurrence');
        } else {
          occurrences.forEach((occurrence, index) => {
            if (!isBefore(occurrence.startDate, occurrence.endDate)) {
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
        } else if (!isBefore(recurrenceStart, recurrenceEnd)) {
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

  validateOrderItems(
    items: OrderItemDto[],
    scheduleSlots: ScheduleSlot[],
  ): ScheduleSlotValidationResult {
    for (const item of items) {
      if (!item.scheduleSlotId) {
        continue;
      }

      const scheduleSlot = scheduleSlots.find(
        (slot) => slot.id === item.scheduleSlotId,
      );

      if (!scheduleSlot) {
        return {
          isValid: false,
          reason: `Schedule slot with ID ${item.scheduleSlotId} not found`,
        };
      }

      if (scheduleSlot.availableOccupancy < item.quantity) {
        return {
          isValid: false,
          reason: `Schedule slot with ID ${item.scheduleSlotId} has insufficient availability`,
        };
      }
    }

    return {
      isValid: true,
    };
  }

  validateScheduleSlotOwnership(params: {
    scheduleSlot: ScheduleSlot | null;
    sellableScheduleId?: string | null;
    sellableActivityId: string;
    scheduleActivityId?: string | null;
    linkedToSchedules: boolean;
  }): ScheduleSlotValidationResult {
    const {
      scheduleSlot,
      sellableScheduleId,
      sellableActivityId,
      scheduleActivityId,
      linkedToSchedules,
    } = params;

    if (!scheduleSlot) {
      return {
        isValid: false,
        reason: 'Schedule slot not found',
      };
    }

    if (!linkedToSchedules || !sellableScheduleId) {
      return {
        isValid: false,
        reason: 'Schedule slot is not valid for this claimable ticket',
      };
    }

    if (scheduleSlot.scheduleId !== sellableScheduleId) {
      return {
        isValid: false,
        reason: 'Schedule slot does not belong to this claimable ticket',
      };
    }

    if (!scheduleActivityId || scheduleActivityId !== sellableActivityId) {
      return {
        isValid: false,
        reason: 'Schedule slot does not belong to this activity',
      };
    }

    return {
      isValid: true,
    };
  }

  private validateRecurrenceConfig(
    pattern: RecurrencePattern,
    config: RecurrenceConfig,
  ): string[] {
    const errors: string[] = [];

    switch (pattern) {
      case RecurrencePattern.daily:
        if (!config.startTime || !config.endTime) {
          errors.push('Recurring schedule requires start and end times');
        } else if (config.startTime >= config.endTime) {
          errors.push('Start time must be before end time');
        }
        if (config.interval && (config.interval < 1 || config.interval > 365)) {
          errors.push('Daily interval must be between 1 and 365 days');
        }
        break;

      case RecurrencePattern.weekly:
        {
          const weeklyTimeRanges = config.weeklyTimeRanges || [];

          if (weeklyTimeRanges.length > 0) {
            errors.push(...this.validateWeeklyTimeRanges(weeklyTimeRanges));
            break;
          }

          if (!config.startTime || !config.endTime) {
            errors.push('Recurring schedule requires start and end times');
          } else if (config.startTime >= config.endTime) {
            errors.push('Start time must be before end time');
          }

          if (!config.daysOfWeek || config.daysOfWeek.length === 0) {
            errors.push(
              'Weekly recurrence requires at least one day of the week',
            );
          } else if (config.daysOfWeek.some((day) => day < 0 || day > 6)) {
            errors.push(
              'Days of week must be between 0 (Sunday) and 6 (Saturday)',
            );
          }
        }
        break;

      case RecurrencePattern.monthly:
        if (!config.startTime || !config.endTime) {
          errors.push('Recurring schedule requires start and end times');
        } else if (config.startTime >= config.endTime) {
          errors.push('Start time must be before end time');
        }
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
      if (!isAfter(slot.endDate, now)) {
        warnings.push(
          `Slot from ${format(slot.startDate, 'yyyy-MM-dd HH:mm')} to ${format(slot.endDate, 'yyyy-MM-dd HH:mm')} is in the past and will be skipped`,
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

    let currentDate = new Date(start);
    let slotCount = 0;

    while (!isAfter(currentDate, end) && slotCount < maxSlots) {
      const slotStart = setSeconds(
        setMinutes(setHours(currentDate, startHour), startMinute),
        0,
      );
      const slotEnd = setSeconds(
        setMinutes(setHours(currentDate, endHour), endMinute),
        0,
      );

      if (!isAfter(slotStart, end)) {
        slots.push({
          startDate: slotStart,
          endDate: slotEnd,
          maxOccupancy: config.maxOccupancy || 20, // Default to 20 if not specified
        });
        slotCount++;
      }

      currentDate = addDays(currentDate, interval);
    }

    return slots;
  }

  private generateWeeklySlots(
    start: Date,
    end: Date,
    config: RecurrenceConfig,
    maxSlots: number,
  ): ScheduleOccurrence[] {
    const normalizedRanges = this.normalizeWeeklyTimeRanges(config);

    if (normalizedRanges.length > 0) {
      return this.generateWeeklySlotsFromRanges(
        start,
        end,
        config,
        normalizedRanges,
        maxSlots,
      );
    }

    const slots: ScheduleOccurrence[] = [];
    const daysOfWeek = (config.daysOfWeek || [])
      .map((day) => Number(day))
      .filter((day) => Number.isFinite(day));
    const [startHour, startMinute] = (config.startTime || '09:00')
      .split(':')
      .map(Number);
    const [endHour, endMinute] = (config.endTime || '17:00')
      .split(':')
      .map(Number);

    let currentDate = startOfWeek(start, { weekStartsOn: 0 }); // Start from Sunday
    let slotCount = 0;

    while (!isAfter(currentDate, end) && slotCount < maxSlots) {
      for (const dayOfWeek of daysOfWeek) {
        const dayOffset = Number(dayOfWeek);
        const slotDate = addDays(currentDate, dayOffset);

        if (!isBefore(slotDate, start) && !isAfter(slotDate, end)) {
          const slotStart = setSeconds(
            setMinutes(setHours(slotDate, startHour), startMinute),
            0,
          );
          const slotEnd = setSeconds(
            setMinutes(setHours(slotDate, endHour), endMinute),
            0,
          );

          slots.push({
            startDate: slotStart,
            endDate: slotEnd,
            maxOccupancy: config.maxOccupancy || 20, // Default to 20 if not specified
          });
          slotCount++;

          if (slotCount >= maxSlots) break;
        }
      }

      // Move to next week
      currentDate = addWeeks(currentDate, 1);
    }

    return slots.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }

  private generateWeeklySlotsFromRanges(
    start: Date,
    end: Date,
    config: RecurrenceConfig,
    weeklyTimeRanges: WeeklyTimeRange[],
    maxSlots: number,
  ): ScheduleOccurrence[] {
    const slots: ScheduleOccurrence[] = [];
    let currentDate = startOfWeek(start, { weekStartsOn: 0 });
    let slotCount = 0;

    while (!isAfter(currentDate, end) && slotCount < maxSlots) {
      for (const range of weeklyTimeRanges) {
        const slotDate = addDays(currentDate, range.dayOfWeek);

        if (isBefore(slotDate, start) || isAfter(slotDate, end)) {
          continue;
        }

        const [startHour, startMinute] = range.startTime.split(':').map(Number);
        const [endHour, endMinute] = range.endTime.split(':').map(Number);

        const slotStart = setSeconds(
          setMinutes(setHours(slotDate, startHour), startMinute),
          0,
        );
        const slotEnd = setSeconds(
          setMinutes(setHours(slotDate, endHour), endMinute),
          0,
        );

        slots.push({
          startDate: slotStart,
          endDate: slotEnd,
          maxOccupancy: config.maxOccupancy || 20,
        });
        slotCount++;

        if (slotCount >= maxSlots) {
          break;
        }
      }

      currentDate = addWeeks(currentDate, 1);
    }

    return slots.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }

  private normalizeWeeklyTimeRanges(
    config: RecurrenceConfig,
  ): WeeklyTimeRange[] {
    return (config.weeklyTimeRanges || [])
      .map((range) => ({
        dayOfWeek: Number(range.dayOfWeek),
        startTime: range.startTime,
        endTime: range.endTime,
      }))
      .filter(
        (range) =>
          Number.isInteger(range.dayOfWeek) &&
          range.dayOfWeek >= 0 &&
          range.dayOfWeek <= 6 &&
          !!range.startTime &&
          !!range.endTime &&
          range.startTime < range.endTime,
      )
      .sort((a, b) =>
        a.dayOfWeek === b.dayOfWeek
          ? a.startTime.localeCompare(b.startTime)
          : a.dayOfWeek - b.dayOfWeek,
      );
  }

  private validateWeeklyTimeRanges(ranges: WeeklyTimeRange[]): string[] {
    const errors: string[] = [];

    if (!ranges.length) {
      return ['Weekly recurrence requires at least one weekly time range'];
    }

    const byDay = new Map<number, WeeklyTimeRange[]>();

    ranges.forEach((range, index) => {
      if (range.dayOfWeek < 0 || range.dayOfWeek > 6) {
        errors.push(
          `Weekly time range ${index + 1}: dayOfWeek must be between 0 and 6`,
        );
      }

      if (!range.startTime || !range.endTime) {
        errors.push(
          `Weekly time range ${index + 1}: startTime and endTime are required`,
        );
        return;
      }

      if (range.startTime >= range.endTime) {
        errors.push(
          `Weekly time range ${index + 1}: startTime must be before endTime`,
        );
      }

      const dayRanges = byDay.get(range.dayOfWeek) || [];
      dayRanges.push(range);
      byDay.set(range.dayOfWeek, dayRanges);
    });

    for (const [dayOfWeek, dayRanges] of byDay.entries()) {
      const sortedDayRanges = [...dayRanges].sort((a, b) =>
        a.startTime.localeCompare(b.startTime),
      );

      for (let i = 1; i < sortedDayRanges.length; i++) {
        const previous = sortedDayRanges[i - 1];
        const current = sortedDayRanges[i];

        if (previous.endTime > current.startTime) {
          errors.push(
            `Weekly time ranges overlap on day ${dayOfWeek} (${previous.startTime}-${previous.endTime} and ${current.startTime}-${current.endTime})`,
          );
        }
      }
    }

    return errors;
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

    let currentDate = new Date(start.getFullYear(), start.getMonth(), 1);
    let slotCount = 0;

    while (!isAfter(currentDate, end) && slotCount < maxSlots) {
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

      if (slotDate && !isBefore(slotDate, start) && !isAfter(slotDate, end)) {
        const slotStart = setSeconds(
          setMinutes(setHours(slotDate, startHour), startMinute),
          0,
        );
        const slotEnd = setSeconds(
          setMinutes(setHours(slotDate, endHour), endMinute),
          0,
        );

        slots.push({
          startDate: slotStart,
          endDate: slotEnd,
          maxOccupancy: config.maxOccupancy || 20, // Default to 20 if not specified
        });
        slotCount++;
      }

      // Move to next month
      currentDate = addMonths(currentDate, 1);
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
    return areIntervalsOverlapping(
      { start: occurrence1.startDate, end: occurrence1.endDate },
      { start: occurrence2.startDate, end: occurrence2.endDate },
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
