import { ApiProperty } from '@nestjs/swagger';

export class OrderItemSellableSummaryDto {
  @ApiProperty({
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Sellable name',
    example: 'General Access Item',
  })
  name: string;

  @ApiProperty({
    description: 'Sellable type',
    example: 'access',
    required: false,
    nullable: true,
  })
  type?: string | null;
}

export class OrderItemScheduleSlotResponseDto {
  @ApiProperty({
    description: 'Schedule slot ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Slot start date and time',
    example: '2025-10-12T15:00:00.000Z',
  })
  startDate: Date;

  @ApiProperty({
    description: 'Slot end date and time',
    example: '2025-10-12T17:00:00.000Z',
  })
  endDate: Date;
}

export class OrderItemActivitySummaryDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Activity title',
    example: 'Clase de Surf al Amanecer',
    required: false,
    nullable: true,
  })
  title?: string | null;

  @ApiProperty({
    description: 'Activity banner URL',
    required: false,
    nullable: true,
  })
  banner?: string | null;

  @ApiProperty({
    description: 'Activity start date',
    required: false,
    nullable: true,
  })
  startDate?: Date | null;

  @ApiProperty({
    description: 'Activity end date',
    required: false,
    nullable: true,
  })
  endDate?: Date | null;

  @ApiProperty({
    description: 'Activity location name',
    required: false,
    nullable: true,
  })
  locationName?: string | null;
}

export class OrderItemResponseDto {
  @ApiProperty({
    description: 'Order item ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Order ID that owns this order item',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  orderId: string;

  @ApiProperty({
    description: 'Activity ID associated with the order item',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Current owner profile ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  ownerUserId: string;

  @ApiProperty({
    description: 'Quantity purchased for this order item',
    example: 2,
  })
  quantity: number;

  @ApiProperty({
    description: 'Unit price',
    example: 50.25,
  })
  unitPrice: number;

  @ApiProperty({
    description: 'Total price for this item',
    example: 100.5,
  })
  totalPrice: number;

  @ApiProperty({
    description: 'Order item scan timestamp',
    required: false,
    nullable: true,
    example: '2026-01-30T12:34:56.000Z',
  })
  scannedAt?: Date | null;

  @ApiProperty({
    description: 'Order item status derived from scan',
    example: 'active',
  })
  status: 'active' | 'used';

  @ApiProperty({
    description: 'Sellable summary',
    type: () => OrderItemSellableSummaryDto,
  })
  sellable: OrderItemSellableSummaryDto;

  @ApiProperty({
    description: 'Schedule slot information, if applicable',
    required: false,
    type: () => OrderItemScheduleSlotResponseDto,
  })
  scheduleSlot?: OrderItemScheduleSlotResponseDto;

  @ApiProperty({
    description: 'Activity summary',
    required: false,
    type: () => OrderItemActivitySummaryDto,
  })
  activity?: OrderItemActivitySummaryDto;
}

export class OrderItemListResponseDto {
  @ApiProperty({
    description: 'List of order items',
    type: [OrderItemResponseDto],
  })
  items: OrderItemResponseDto[];

  @ApiProperty({
    description: 'Total count of order items',
    example: 150,
  })
  total: number;
}
