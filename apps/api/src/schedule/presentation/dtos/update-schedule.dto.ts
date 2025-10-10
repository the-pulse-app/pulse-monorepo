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
import { RecurrencePattern } from '@prisma/client';

export class UpdateScheduleRequestDto {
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

  // Single occurrence fields
  @ApiProperty({
    description: 'Start date for single occurrence',
    example: '2024-06-15T10:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString({}, { message: 'Start date must be a valid ISO date string' })
  startDate?: Date;

  @ApiProperty({
    description: 'End date for single occurrence',
    example: '2024-06-15T18:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString({}, { message: 'End date must be a valid ISO date string' })
  endDate?: Date;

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
  recurrenceStart?: Date;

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
  recurrenceEnd?: Date;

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
