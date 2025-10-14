import {
  ScheduleType,
  RecurrencePattern,
  RecurrenceConfig,
  ScheduleOccurrence,
} from '../types/schedule.types';

export class Schedule {
  constructor(
    public readonly id: string,
    public readonly activityId: string,
    public readonly type: ScheduleType,
    public readonly name?: string,
    public readonly description?: string,
    public readonly occurrences?: ScheduleOccurrence[],
    public readonly recurrencePattern?: RecurrencePattern,
    public readonly recurrenceStart?: Date,
    public readonly recurrenceEnd?: Date,
    public readonly recurrenceConfig?: RecurrenceConfig,
    public readonly startDate?: Date,
    public readonly endDate?: Date,
    public readonly createdAt?: Date,
    public readonly updatedAt?: Date,
  ) {}

  static createMultiple(
    id: string,
    activityId: string,
    occurrences: ScheduleOccurrence[],
    name?: string,
    description?: string,
  ): Schedule {
    const range = Schedule.calculateRangeFromOccurrences(occurrences);

    return new Schedule(
      id,
      activityId,
      ScheduleType.multiple,
      name,
      description,
      occurrences,
      undefined,
      undefined,
      undefined,
      undefined,
      range?.start,
      range?.end,
    );
  }

  static createRecurring(
    id: string,
    activityId: string,
    pattern: RecurrencePattern,
    recurrenceStart: Date,
    recurrenceEnd: Date,
    config: RecurrenceConfig,
    name?: string,
    description?: string,
  ): Schedule {
    return new Schedule(
      id,
      activityId,
      ScheduleType.recurring,
      name,
      description,
      undefined, // occurrences
      pattern,
      recurrenceStart,
      recurrenceEnd,
      config,
      recurrenceStart,
      recurrenceEnd,
    );
  }

  isMultiple(): boolean {
    return this.type === ScheduleType.multiple;
  }

  isRecurring(): boolean {
    return this.type === ScheduleType.recurring;
  }

  getDateRange(): { start: Date; end: Date } | null {
    if (this.startDate && this.endDate) {
      return { start: this.startDate, end: this.endDate };
    }

    if (this.isMultiple() && this.occurrences && this.occurrences.length > 0) {
      return Schedule.calculateRangeFromOccurrences(this.occurrences);
    }

    if (this.isRecurring() && this.recurrenceStart && this.recurrenceEnd) {
      return { start: this.recurrenceStart, end: this.recurrenceEnd };
    }

    return null;
  }

  private static calculateRangeFromOccurrences(
    occurrences: ScheduleOccurrence[],
  ): { start: Date; end: Date } | null {
    if (!occurrences || occurrences.length === 0) {
      return null;
    }

    const sortedOccurrences = [...occurrences].sort(
      (a, b) => a.startDate.getTime() - b.startDate.getTime(),
    );

    return {
      start: sortedOccurrences[0].startDate,
      end: sortedOccurrences[sortedOccurrences.length - 1].endDate,
    };
  }
}
