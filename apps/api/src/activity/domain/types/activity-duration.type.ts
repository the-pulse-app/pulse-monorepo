export type ActivityDurationUnit = 'hours' | 'days';

export interface ActivityDuration {
  value: number;
  unit: ActivityDurationUnit;
}
