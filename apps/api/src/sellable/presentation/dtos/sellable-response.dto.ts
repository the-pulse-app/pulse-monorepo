import { ApiProperty } from '@nestjs/swagger';
import { SellableType } from '@prisma/client';

export class SellableResponseDto {
  @ApiProperty({
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Sellable type',
    example: 'access',
    enum: SellableType,
  })
  type: SellableType;

  @ApiProperty({
    description: 'Sellable name',
    example: 'General Access Ticket',
  })
  name: string;

  @ApiProperty({
    description: 'Sellable description',
    example: 'Access to all event areas with standard amenities',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'Sellable image URL',
    example: 'https://example.com/ticket-image.jpg',
    nullable: true,
  })
  image: string | null;

  @ApiProperty({
    description: 'Price in decimal format',
    example: 50.0,
  })
  price: number;

  @ApiProperty({
    description: 'Available quantity',
    example: 100,
  })
  quantity: number;

  @ApiProperty({
    description: 'Available quantity',
    example: 100,
  })
  availableAmount: number;

  @ApiProperty({
    description: 'Approved sold quantity',
    example: 24,
    required: false,
  })
  soldQuantity?: number;

  @ApiProperty({
    description: 'Minimum quantity per purchase',
    example: 1,
  })
  minQuantity: number;

  @ApiProperty({
    description: 'Maximum quantity per purchase',
    example: 2,
  })
  maxQuantity: number;

  @ApiProperty({
    description: 'Step increment for quantity selection',
    example: 1,
  })
  step: number;

  @ApiProperty({
    description: 'Whether the sellable is transferable',
    example: false,
  })
  transferable: boolean;

  @ApiProperty({
    description: 'Whether the sellable is visible to public',
    example: true,
  })
  visible: boolean;

  @ApiProperty({
    description:
      'Whether the sellable is linked to multiple schedules (stock managed per slot)',
    example: false,
  })
  linkedToSchedules: boolean;

  @ApiProperty({
    description:
      'Whether this sellable is a free claimable ticket (one per user per event)',
    example: false,
  })
  isClaimableFree: boolean;

  @ApiProperty({
    description: 'Whether the sellable already has at least one order item',
    example: false,
  })
  hasOrderItems: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2023-12-01T10:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2023-12-01T10:00:00.000Z',
  })
  updatedAt: Date;
}

export class SellableListResponseDto {
  @ApiProperty({
    description: 'List of sellables',
    type: [SellableResponseDto],
  })
  sellables: SellableResponseDto[];

  @ApiProperty({
    description: 'Total count of sellables',
    example: 5,
  })
  total: number;
}
