import { Injectable } from '@nestjs/common';
import {
  isBefore,
  isAfter,
  areIntervalsOverlapping,
  addDays,
  addWeeks,
  addMonths,
  startOfWeek,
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

const SCHEDULE_TIMEZONE_OFFSET = '-03:00';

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
          errors.push('Un horario múltiple requiere al menos una ocurrencia');
        } else {
          occurrences.forEach((occurrence, index) => {
            if (!isBefore(occurrence.startDate, occurrence.endDate)) {
              errors.push(
                `Ocurrencia ${index + 1}: la fecha de inicio tiene que ser anterior a la de fin`,
              );
            }
          });

          // Check for overlapping occurrences
          for (let i = 0; i < occurrences.length; i++) {
            for (let j = i + 1; j < occurrences.length; j++) {
              if (this.isOverlapping(occurrences[i], occurrences[j])) {
                errors.push(
                  `Las ocurrencias ${i + 1} y ${j + 1} se superponen`,
                );
              }
            }
          }
        }
        break;

      case ScheduleType.recurring:
        if (!recurrencePattern) {
          errors.push(
            'Un horario recurrente requiere un patrón de recurrencia',
          );
        }
        if (!recurrenceStart || !recurrenceEnd) {
          errors.push(
            'Un horario recurrente requiere fecha de inicio y de fin',
          );
        } else if (!isBefore(recurrenceStart, recurrenceEnd)) {
          errors.push(
            'La fecha de inicio de la recurrencia tiene que ser anterior a la de fin',
          );
        }
        if (!recurrenceConfig) {
          errors.push(
            'Un horario recurrente requiere configuración de recurrencia',
          );
        } else {
          const configErrors = this.validateRecurrenceConfig(
            recurrencePattern!,
            recurrenceConfig,
          );
          errors.push(...configErrors);
        }
        break;

      default:
        errors.push('El tipo de horario no es válido');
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
          reason: `No encontramos el cupo horario con ID ${item.scheduleSlotId}.`,
        };
      }

      if (scheduleSlot.availableOccupancy < item.quantity) {
        return {
          isValid: false,
          reason: `El cupo horario con ID ${item.scheduleSlotId} no tiene disponibilidad suficiente.`,
        };
      }
    }

    return {
      isValid: true,
    };
  }

  validateScheduleSlotOwnership(params: {
    scheduleSlot: ScheduleSlot | null;
    sellableActivityId: string;
    scheduleActivityId?: string | null;
    linkedToSchedules: boolean;
  }): ScheduleSlotValidationResult {
    const {
      scheduleSlot,
      sellableActivityId,
      scheduleActivityId,
      linkedToSchedules,
    } = params;

    if (!scheduleSlot) {
      return {
        isValid: false,
        reason: 'No encontramos el cupo horario',
      };
    }

    if (!linkedToSchedules) {
      return {
        isValid: false,
        reason: 'Este cupo horario no es válido para este ticket reclamable',
      };
    }

    if (!scheduleActivityId || scheduleActivityId !== sellableActivityId) {
      return {
        isValid: false,
        reason: 'Este cupo horario no pertenece a esta actividad',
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
          errors.push('Un horario recurrente requiere hora de inicio y de fin');
        } else if (config.startTime >= config.endTime) {
          errors.push('La hora de inicio tiene que ser anterior a la de fin');
        }
        if (config.interval && (config.interval < 1 || config.interval > 365)) {
          errors.push('El intervalo diario tiene que estar entre 1 y 365 días');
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
            errors.push(
              'Un horario recurrente requiere hora de inicio y de fin',
            );
          } else if (config.startTime >= config.endTime) {
            errors.push('La hora de inicio tiene que ser anterior a la de fin');
          }

          if (!config.daysOfWeek || config.daysOfWeek.length === 0) {
            errors.push(
              'La recurrencia semanal requiere al menos un día de la semana',
            );
          } else if (config.daysOfWeek.some((day) => day < 0 || day > 6)) {
            errors.push(
              'Los días de la semana tienen que estar entre 0 (domingo) y 6 (sábado)',
            );
          }
        }
        break;

      case RecurrencePattern.monthly:
        if (!config.startTime || !config.endTime) {
          errors.push('Un horario recurrente requiere hora de inicio y de fin');
        } else if (config.startTime >= config.endTime) {
          errors.push('La hora de inicio tiene que ser anterior a la de fin');
        }
        if (!config.dayOfMonth && !config.weekOfMonth) {
          errors.push(
            'La recurrencia mensual requiere día del mes o semana del mes',
          );
        }
        if (
          config.dayOfMonth &&
          (config.dayOfMonth < 1 || config.dayOfMonth > 31)
        ) {
          errors.push('El día del mes tiene que estar entre 1 y 31');
        }
        if (
          config.weekOfMonth &&
          (config.weekOfMonth < -1 ||
            config.weekOfMonth > 4 ||
            config.weekOfMonth === 0)
        ) {
          errors.push(
            'La semana del mes tiene que ser 1-4 o -1 (última semana)',
          );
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
          `El cupo horario de ${format(slot.startDate, 'yyyy-MM-dd HH:mm')} a ${format(slot.endDate, 'yyyy-MM-dd HH:mm')} quedó en el pasado y se va a omitir`,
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
      const slotStart = this.buildRecurringSlotDate(
        currentDate,
        startHour,
        startMinute,
      );
      const slotEnd = this.buildRecurringSlotDate(
        currentDate,
        endHour,
        endMinute,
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

    let currentDate = startOfWeek(start, { weekStartsOn: 0 });
    let slotCount = 0;

    while (!isAfter(currentDate, end) && slotCount < maxSlots) {
      for (const dayOfWeek of daysOfWeek) {
        const dayOffset = Number(dayOfWeek);
        const slotDate = addDays(currentDate, dayOffset);

        if (!isBefore(slotDate, start) && !isAfter(slotDate, end)) {
          const slotStart = this.buildRecurringSlotDate(
            slotDate,
            startHour,
            startMinute,
          );
          const slotEnd = this.buildRecurringSlotDate(
            slotDate,
            endHour,
            endMinute,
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

        const slotStart = this.buildRecurringSlotDate(
          slotDate,
          startHour,
          startMinute,
        );
        const slotEnd = this.buildRecurringSlotDate(
          slotDate,
          endHour,
          endMinute,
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
      return [
        'La recurrencia semanal requiere al menos una franja horaria semanal',
      ];
    }

    const byDay = new Map<number, WeeklyTimeRange[]>();

    ranges.forEach((range, index) => {
      if (range.dayOfWeek < 0 || range.dayOfWeek > 6) {
        errors.push(
          `Franja horaria semanal ${index + 1}: el día de la semana tiene que estar entre 0 y 6`,
        );
      }

      if (!range.startTime || !range.endTime) {
        errors.push(
          `Franja horaria semanal ${index + 1}: la hora de inicio y la de fin son obligatorias`,
        );
        return;
      }

      if (range.startTime >= range.endTime) {
        errors.push(
          `Franja horaria semanal ${index + 1}: la hora de inicio tiene que ser anterior a la de fin`,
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
            `Las franjas horarias semanales se superponen en el día ${dayOfWeek} (${previous.startTime}-${previous.endTime} y ${current.startTime}-${current.endTime})`,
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
        slotDate = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          config.dayOfMonth,
        );

        if (slotDate.getMonth() !== currentDate.getMonth()) {
          slotDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            0,
          );
        }
      } else if (config.weekOfMonth && config.dayOfWeek !== undefined) {
        slotDate = this.getNthWeekdayOfMonth(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          config.dayOfWeek,
          config.weekOfMonth,
        );
      }

      if (slotDate && !isBefore(slotDate, start) && !isAfter(slotDate, end)) {
        const slotStart = this.buildRecurringSlotDate(
          slotDate,
          startHour,
          startMinute,
        );
        const slotEnd = this.buildRecurringSlotDate(
          slotDate,
          endHour,
          endMinute,
        );

        slots.push({
          startDate: slotStart,
          endDate: slotEnd,
          maxOccupancy: config.maxOccupancy || 20, // Default to 20 if not specified
        });
        slotCount++;
      }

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
      const lastDay = new Date(year, month + 1, 0);
      const lastWeekday = lastDay.getDay();
      const daysBack = (lastWeekday - dayOfWeek + 7) % 7;
      targetDate = new Date(year, month, lastDay.getDate() - daysBack);
    } else {
      const daysFromFirst = (dayOfWeek - firstWeekday + 7) % 7;
      const targetDay = 1 + daysFromFirst + (weekOfMonth - 1) * 7;
      targetDate = new Date(year, month, targetDay);

      if (targetDate.getMonth() !== month) {
        return null;
      }
    }

    return targetDate;
  }

  private buildRecurringSlotDate(
    slotDate: Date,
    hour: number,
    minute: number,
  ): Date {
    const year = slotDate.getUTCFullYear();
    const month = String(slotDate.getUTCMonth() + 1).padStart(2, '0');
    const day = String(slotDate.getUTCDate()).padStart(2, '0');
    const hourString = String(hour).padStart(2, '0');
    const minuteString = String(minute).padStart(2, '0');

    return new Date(
      `${year}-${month}-${day}T${hourString}:${minuteString}:00${SCHEDULE_TIMEZONE_OFFSET}`,
    );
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
