import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsEnum,
  IsDateString,
  IsArray,
  ValidateNested,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ScheduleType, RecurrencePattern } from '@prisma/client';

export class ScheduleOccurrenceDto {
  @ApiProperty({
    description: 'Start date and time of the occurrence',
    example: '2024-06-15T10:00:00.000Z',
  })
  @IsDateString(
    {},
    { message: 'La fecha de inicio tiene que ser una fecha ISO válida' },
  )
  @IsNotEmpty({ message: 'La fecha de inicio es obligatoria' })
  startDate: string;

  @ApiProperty({
    description: 'End date and time of the occurrence',
    example: '2024-06-15T18:00:00.000Z',
  })
  @IsDateString(
    {},
    { message: 'La fecha de fin tiene que ser una fecha ISO válida' },
  )
  @IsNotEmpty({ message: 'La fecha de fin es obligatoria' })
  endDate: string;

  @ApiProperty({
    description: 'Maximum occupancy for this occurrence',
    example: 20,
  })
  @IsNumber()
  @Min(1, { message: 'La capacidad máxima tiene que ser como mínimo 1' })
  @Max(10000, { message: 'La capacidad máxima no puede superar 10000' })
  maxOccupancy: number;
}

export class WeeklyTimeRangeDto {
  @ApiProperty({
    description: 'Day of week (0=Sunday, 1=Monday, etc.)',
    example: 1,
  })
  @IsNumber()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({
    description: 'Start time in HH:mm format',
    example: '09:00',
  })
  @IsString()
  @IsNotEmpty({ message: 'La hora de inicio es obligatoria' })
  startTime: string;

  @ApiProperty({
    description: 'End time in HH:mm format',
    example: '11:00',
  })
  @IsString()
  @IsNotEmpty({ message: 'La hora de fin es obligatoria' })
  endTime: string;
}

export class RecurrenceConfigDto {
  @ApiProperty({
    description:
      'Weekly time ranges (supports multiple time windows per day for weekly recurrence)',
    required: false,
    example: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '11:00' },
      { dayOfWeek: 1, startTime: '15:00', endTime: '17:00' },
      { dayOfWeek: 3, startTime: '10:00', endTime: '12:00' },
    ],
    type: [WeeklyTimeRangeDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WeeklyTimeRangeDto)
  weeklyTimeRanges?: WeeklyTimeRangeDto[];

  @ApiProperty({
    description: 'Interval for daily recurrence (every N days)',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  interval?: number;

  @ApiProperty({
    description:
      'Days of week for weekly recurrence (0=Sunday, 1=Monday, etc.)',
    example: [1, 3, 5],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  daysOfWeek?: number[];

  @ApiProperty({
    description: 'Day of month for monthly recurrence',
    example: 15,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  dayOfMonth?: number;

  @ApiProperty({
    description: 'Week of month for monthly recurrence (1-4, -1 for last)',
    example: 2,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  weekOfMonth?: number;

  @ApiProperty({
    description: 'Day of week for monthly recurrence',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(6)
  dayOfWeek?: number;

  @ApiProperty({
    description: 'Start time in HH:mm format',
    example: '09:00',
    required: false,
  })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiProperty({
    description: 'End time in HH:mm format',
    example: '17:00',
    required: false,
  })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiProperty({
    description: 'Maximum number of occurrences',
    example: 10,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxOccurrences?: number;

  @ApiProperty({
    description: 'End date for recurrence',
    example: '2024-12-31T23:59:59.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    description: 'Maximum occupancy for each occurrence',
    example: 20,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1, { message: 'La capacidad máxima tiene que ser como mínimo 1' })
  @Max(10000, { message: 'La capacidad máxima no puede superar 10000' })
  maxOccupancy?: number;
}

export class CreateScheduleRequestDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la actividad es obligatorio' })
  @IsUUID(4, { message: 'El ID de la actividad tiene que ser un UUID válido' })
  activityId: string;

  @ApiProperty({
    description: 'Schedule type',
    example: 'multiple',
    enum: ScheduleType,
  })
  @IsEnum(ScheduleType, {
    message: 'El tipo tiene que ser uno de estos valores: multiple, recurring',
  })
  @IsNotEmpty({ message: 'El tipo es obligatorio' })
  type: ScheduleType;

  @ApiProperty({
    description: 'Schedule name',
    example: 'Morning Sessions',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Schedule description',
    example: 'Daily morning training sessions',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  // Multiple occurrences
  @ApiProperty({
    description: 'Array of occurrences for multiple type',
    type: [ScheduleOccurrenceDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleOccurrenceDto)
  occurrences?: ScheduleOccurrenceDto[];

  // Recurring pattern fields
  @ApiProperty({
    description: 'Recurrence pattern',
    example: 'weekly',
    enum: RecurrencePattern,
    required: false,
  })
  @IsOptional()
  @IsEnum(RecurrencePattern, {
    message:
      'El patrón de recurrencia tiene que ser uno de estos valores: daily, weekly, monthly',
  })
  recurrencePattern?: RecurrencePattern;

  @ApiProperty({
    description: 'Start date for recurrence',
    example: '2024-06-01T00:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString(
    {},
    {
      message:
        'La fecha de inicio de la recurrencia tiene que ser una fecha ISO válida',
    },
  )
  recurrenceStart?: string;

  @ApiProperty({
    description: 'End date for recurrence',
    example: '2024-12-31T23:59:59.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString(
    {},
    {
      message:
        'La fecha de fin de la recurrencia tiene que ser una fecha ISO válida',
    },
  )
  recurrenceEnd?: string;

  @ApiProperty({
    description: 'Recurrence configuration',
    type: RecurrenceConfigDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => RecurrenceConfigDto)
  recurrenceConfig?: RecurrenceConfigDto;
}
