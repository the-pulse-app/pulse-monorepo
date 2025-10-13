import { ApiProperty } from '@nestjs/swagger';
import { LocationResponseDto } from './location.dto';
import { ActivityDuration } from '@/activity/domain/types/activity-duration.type';

export class ActivityResponseDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Organizer ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  organizerId: string;

  @ApiProperty({
    description: 'Category ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  categoryId: string;

  @ApiProperty({
    description: 'Activity title',
    example: 'Maratón de Buenos Aires 2024',
  })
  title: string;

  @ApiProperty({
    description: 'Activity date',
    example: '2024-06-15T10:00:00.000Z',
  })
  date: Date;

  @ApiProperty({
    description: 'Activity description',
    example: 'Join us for an amazing outdoor adventure!',
    required: false,
  })
  description: string | null;

  @ApiProperty({
    description: 'Activity banner image URL',
    example: 'https://example.com/activity-banner.jpg',
    required: false,
  })
  banner: string | null;

  @ApiProperty({
    description: 'Activity location',
    type: LocationResponseDto,
    required: false,
  })
  location: LocationResponseDto | null;

  @ApiProperty({
    description: 'Activity start date and time',
    example: '2024-06-15T10:00:00.000Z',
  })
  startDate: Date;

  @ApiProperty({
    description: 'Activity end date and time',
    example: '2024-06-15T18:00:00.000Z',
  })
  endDate: Date;

  @ApiProperty({
    description:
      'Calculated start date considering generated schedule slots when present',
    example: '2024-06-10T09:00:00.000Z',
  })
  startDateCalculated: Date;

  @ApiProperty({
    description:
      'Calculated end date considering generated schedule slots when present',
    example: '2024-06-25T18:00:00.000Z',
  })
  endDateCalculated: Date;

  @ApiProperty({
    description: 'Rounded activity duration',
    example: { value: 2, unit: 'days' },
    required: false,
  })
  duration: ActivityDuration | null;

  @ApiProperty({
    description: 'Whether the activity requires documentation',
    example: false,
  })
  requiresDocumentation: boolean;

  @ApiProperty({
    description: 'Required items for the activity',
    example: ['Passport', 'Medical certificate', 'Sports shoes'],
    required: false,
  })
  requiredItems: string[] | null;

  @ApiProperty({
    description: 'Items included in the activity',
    example: ['Transportation', 'Meals', 'Equipment rental'],
    required: false,
  })
  includedItems: string[] | null;

  @ApiProperty({
    description: 'Activity status',
    example: 'published',
    enum: ['draft', 'published', 'cancelled', 'completed'],
  })
  status: string;

  @ApiProperty({
    description: 'Activity badge',
    example: 'featured',
    required: false,
  })
  badge: string | null;

  @ApiProperty({
    description: 'Creation date',
    example: '2023-12-01T10:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2023-12-01T10:00:00.000Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Activity organizer',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      userType: 'organizer',
    },
  })
  organizer: {
    id: string;
    userType: string;
    name: string;
    avatar: string;
  };

  @ApiProperty({
    description: 'Activity category',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Hiking & Trekking',
    },
  })
  category: {
    id: string;
    name: string;
  };

  @ApiProperty({
    description: 'Whether the activity is highlighted',
    example: false,
  })
  highlighted: boolean;

  @ApiProperty({
    description: 'Whether the activity has complex schedules',
    example: false,
  })
  hasSchedule: boolean;

  @ApiProperty({
    description: 'Whether any schedule slot is currently active',
    example: true,
  })
  hasActiveSchedules: boolean;

  @ApiProperty({
    description: 'Available sellables for this activity',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        type: {
          type: 'string',
          enum: [
            'access',
            'merch',
            'food',
            'parking',
            'insurance',
            'equipment',
          ],
        },
        name: { type: 'string' },
        description: { type: 'string', nullable: true },
        price: { type: 'number' },
        quantity: { type: 'number' },
        transferable: { type: 'boolean' },
        visible: { type: 'boolean' },
      },
    },
  })
  sellables: Array<{
    id: string;
    type: string;
    name: string;
    description: string | null;
    price: number;
    quantity: number;
    transferable: boolean;
    visible: boolean;
    minQuantity: number;
    maxQuantity: number;
    step: number;
  }>;
}

export class ActivityListResponseDto {
  @ApiProperty({
    description: 'List of activities',
    type: [ActivityResponseDto],
  })
  activities: ActivityResponseDto[];
}

export class DeleteActivityResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;
}
