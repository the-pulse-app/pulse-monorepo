import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ScheduleOccurrenceDto,
  RecurrenceConfigDto,
} from './create-schedule.dto';
import { RecurrencePattern, ScheduleType } from '@prisma/client';

export class UpdateScheduleRequestDto {
  @ApiProperty({
    description: 'Schedule type',
    example: 'multiple',
    enum: ScheduleType,
    required: false,
  })
  @IsOptional()
  @IsEnum(ScheduleType, {
    message: 'Type must be one of: multiple, recurring',
  })
  type?: ScheduleType;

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
    message: 'Recurrence pattern must be one of: daily, weekly, monthly',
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
    { message: 'Recurrence start must be a valid ISO date string' },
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
    { message: 'Recurrence end must be a valid ISO date string' },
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
