import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  OrderItemActivitySummaryDto,
  OrderItemScheduleSlotResponseDto,
  OrderItemSellableSummaryDto,
} from '@/order/presentation/dtos/order-item-response.dto';
import { ScheduleResponseDto } from '@/schedule/presentation/dtos/schedule-response.dto';

export class OrderItemActivityItemDto {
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
    required: false,
    nullable: true,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  ownerUserId?: string | null;

  @ApiProperty({
    description: 'Name of user who transferred this item to current owner',
    required: false,
    nullable: true,
    example: 'Santiago Diaz',
  })
  receivedFromName?: string | null;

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
    description: 'Whether this sellable can be transferred',
    required: false,
    nullable: true,
    example: true,
  })
  transferable?: boolean | null;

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
    description: 'Whether the current user bought this item',
    example: true,
  })
  isBoughtByMe: boolean;

  @ApiProperty({
    description: 'Whether the current user is the current owner',
    example: true,
  })
  isOwnedByMe: boolean;

  @ApiProperty({
    description: 'Whether the current user already sent this item',
    example: false,
  })
  isSentByMe: boolean;

  @ApiProperty({
    description: 'Whether this item was received by current user',
    example: false,
  })
  isReceived: boolean;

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
    description:
      'Whether this ticket needs a schedule assignment before showing the QR',
    example: true,
  })
  needsScheduleAssignment: boolean;

  @ApiProperty({
    description: 'Activity summary',
    required: false,
    type: () => OrderItemActivitySummaryDto,
  })
  activity?: OrderItemActivitySummaryDto;
}

export class OrderItemActivityTotalsDto {
  @ApiProperty({ example: 3 })
  totalCount: number;

  @ApiProperty({ example: 2 })
  ownedCount: number;

  @ApiProperty({ example: 1 })
  sentCount: number;

  @ApiProperty({ example: 1 })
  receivedCount: number;
}

export class OrderItemActivityItemsResponseDto {
  @ApiProperty({
    description: 'Items linked to the activity for current user',
    type: [OrderItemActivityItemDto],
  })
  items: OrderItemActivityItemDto[];

  @ApiProperty({
    description: 'Aggregated counters for activity items',
    type: () => OrderItemActivityTotalsDto,
  })
  totals: OrderItemActivityTotalsDto;

  @ApiProperty({
    description: 'Available schedules for this activity',
    required: false,
    type: [ScheduleResponseDto],
  })
  schedules?: ScheduleResponseDto[];
}

export class OrderItemActivityItemsQueryDto {
  @ApiProperty({
    description: 'Activity UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  activityId: string;
}
