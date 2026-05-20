import { ApiProperty } from '@nestjs/swagger';
import { LocationResponseDto } from './location.dto';
import { ActivityDuration } from '@/activity/domain/types/activity-duration.type';
import { ScheduleResponseDto } from '@/schedule/presentation/dtos/schedule-response.dto';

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
    description: 'Activity Type ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  activityTypeId: string | null;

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
    description: 'Activity gallery image URLs',
    type: String,
    example: [
      'https://example.com/activity-image-1.jpg',
      'https://example.com/activity-image-2.jpg',
    ],
    isArray: true,
  })
  images: string[];

  @ApiProperty({
    description: 'Activity location',
    type: LocationResponseDto,
    required: false,
  })
  location: LocationResponseDto | null;

  @ApiProperty({
    description: 'Location name for display in the app',
    example: 'Parque Central',
    required: false,
  })
  locationName: string | null;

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
    type: String,
    isArray: true,
    example: ['Passport', 'Medical certificate', 'Sports shoes'],
    required: false,
  })
  requiredItems: string[] | null;

  @ApiProperty({
    description: 'Items included in the activity',
    type: String,
    isArray: true,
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
    description:
      'Activity organizer - organization data if available, otherwise user data',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Mountain Adventures Club',
      avatar: 'https://example.com/org-avatar.jpg',
      phone: '+1234567890',
      contactEmail: 'contact@mountainadventures.com',
      website: 'https://mountainadventures.com',
      address: '123 Mountain View St, Colorado, USA',
      description: 'We organize outdoor adventures',
      bankTransferEnabled: true,
      bankTransferInstructionsMarkdown:
        '**Alias:** pulse.organizer\n\nEnviar comprobante luego del pago.',
      socialLinks: {
        instagram: 'https://instagram.com/mountainadventures',
        facebook: 'https://facebook.com/mountainadventures',
      },
    },
  })
  organizer: {
    id: string;
    name: string;
    avatar: string;
    phone?: string;
    contactEmail?: string;
    website?: string;
    address?: string;
    description?: string;
    bankTransferEnabled?: boolean;
    bankTransferInstructionsMarkdown?: string | null;
    socialLinks?: Record<string, string>;
    userType?: string; // Only present for fallback user data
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
    description: 'Activity type',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Adventure',
    },
    required: false,
  })
  activityType: {
    id: string;
    name: string;
  } | null;

  @ApiProperty({
    description: 'Whether the activity is highlighted',
    example: false,
  })
  highlighted: boolean;

  @ApiProperty({
    description: 'Whether the activity is hidden from public discovery lists',
    example: false,
  })
  isHidden: boolean;

  @ApiProperty({
    description:
      'Whether the organizer has a linked Mercado Pago account for marketplace payments',
    example: true,
  })
  hasLinkedMercadoPagoAccount: boolean;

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
        availableAmount: { type: 'number' },
        soldQuantity: { type: 'number' },
        transferable: { type: 'boolean' },
        visible: { type: 'boolean' },
        isClaimableFree: { type: 'boolean' },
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
    availableAmount: number;
    soldQuantity?: number;
    transferable: boolean;
    visible: boolean;
    minQuantity: number;
    maxQuantity: number;
    step: number;
    image?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
    linkedToSchedules: boolean;
    isClaimableFree: boolean;
  }>;

  @ApiProperty({
    description: 'Schedules associated with the activity',
    type: [ScheduleResponseDto],
    required: false,
  })
  schedules?: ScheduleResponseDto[];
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
