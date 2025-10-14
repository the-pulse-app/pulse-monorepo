import { ApiProperty } from '@nestjs/swagger';

export class ScheduleSlotResponseDto {
  @ApiProperty({
    description: 'Schedule slot ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Schedule ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  scheduleId: string;

  @ApiProperty({
    description: 'Slot start date and time',
    example: '2024-06-15T10:00:00.000Z',
  })
  startDate: Date;

  @ApiProperty({
    description: 'Slot end date and time',
    example: '2024-06-15T18:00:00.000Z',
  })
  endDate: Date;

  @ApiProperty({
    description: 'Maximum occupancy for this slot',
    example: 20,
  })
  maxOccupancy: number;

  @ApiProperty({
    description: 'Available occupancy for this slot',
    example: 15,
  })
  availableOccupancy: number;

  @ApiProperty({
    description: 'Whether the slot is active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-06-01T12:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-06-01T12:00:00.000Z',
  })
  updatedAt: Date;
}

export class ScheduleResponseDto {
  @ApiProperty({
    description: 'Schedule ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Schedule type',
    example: 'multiple',
    enum: ['multiple', 'recurring'],
  })
  type: string;

  @ApiProperty({
    description: 'Schedule name',
    example: 'Morning Sessions',
    required: false,
  })
  name: string | null;

  @ApiProperty({
    description: 'Schedule description',
    example: 'Daily morning training sessions',
    required: false,
  })
  description: string | null;

  @ApiProperty({
    description: 'Calculated schedule start date',
    example: '2024-06-10T09:00:00.000Z',
    required: false,
  })
  startDate: Date | null;

  @ApiProperty({
    description: 'Calculated schedule end date',
    example: '2024-06-25T18:00:00.000Z',
    required: false,
  })
  endDate: Date | null;

  @ApiProperty({
    description: 'Array of occurrences for multiple type',
    required: false,
  })
  occurrences: any | null;

  @ApiProperty({
    description: 'Recurrence pattern',
    example: 'weekly',
    enum: ['daily', 'weekly', 'monthly'],
    required: false,
  })
  recurrencePattern: string | null;

  @ApiProperty({
    description: 'Start date for recurrence',
    example: '2024-06-01T00:00:00.000Z',
    required: false,
  })
  recurrenceStart: Date | null;

  @ApiProperty({
    description: 'End date for recurrence',
    example: '2024-12-31T23:59:59.000Z',
    required: false,
  })
  recurrenceEnd: Date | null;

  @ApiProperty({
    description: 'Recurrence configuration',
    required: false,
  })
  recurrenceConfig: any | null;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-06-01T12:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-06-01T12:00:00.000Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Generated schedule slots',
    type: [ScheduleSlotResponseDto],
    required: false,
  })
  slots?: ScheduleSlotResponseDto[];
}

export class CreateScheduleResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({ description: 'Created schedule', type: ScheduleResponseDto })
  schedule: ScheduleResponseDto;

  @ApiProperty({
    description: 'Generated slots',
    type: [ScheduleSlotResponseDto],
  })
  slots: ScheduleSlotResponseDto[];
}

export class UpdateScheduleResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({ description: 'Updated schedule', type: ScheduleResponseDto })
  schedule: ScheduleResponseDto;

  @ApiProperty({
    description: 'Updated slots',
    type: [ScheduleSlotResponseDto],
  })
  slots: ScheduleSlotResponseDto[];
}

export class DeleteScheduleResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;
}

export class ScheduleListResponseDto {
  @ApiProperty({
    description: 'List of schedules',
    type: [ScheduleResponseDto],
  })
  schedules: ScheduleResponseDto[];

  @ApiProperty({ description: 'Total count' })
  total: number;
}
