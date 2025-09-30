import { ApiProperty } from '@nestjs/swagger';
import type { OrderStatus } from '@prisma/client';

export class ActivitySummaryDto {
  @ApiProperty({ description: 'Activity ID' })
  id: string;

  @ApiProperty({
    description: 'Activity title',
    required: false,
    nullable: true,
  })
  title?: string | null;

  @ApiProperty({
    description: 'Activity banner image',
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
    description: 'Activity category information',
    required: false,
    type: Object,
  })
  category?: {
    id: string;
    name: string;
  } | null;

  @ApiProperty({
    description: 'Activity location information',
    required: false,
    type: Object,
    nullable: true,
  })
  location?: {
    id: string;
    name: string | null;
    address: string | null;
  } | null;
}

export class ActivityOrderItemDto {
  @ApiProperty({ description: 'Order item ID' })
  id: string;

  @ApiProperty({ description: 'Order ID that owns this item' })
  orderId: string;

  @ApiProperty({ description: 'Sellable ID' })
  sellableId: string;

  @ApiProperty({ description: 'Sellable name', required: false })
  sellableName?: string;

  @ApiProperty({ description: 'Quantity purchased', example: 2 })
  quantity: number;

  @ApiProperty({ description: 'Unit price for the sellable', example: 150 })
  unitPrice: number;

  @ApiProperty({ description: 'Total price for this item entry', example: 300 })
  totalPrice: number;
}

export class ActivityOrderDto {
  @ApiProperty({ description: 'Order ID' })
  id: string;

  @ApiProperty({ description: 'Activity ID associated with the order' })
  activityId: string;

  @ApiProperty({ description: 'Order subtotal value' })
  subtotal: number;

  @ApiProperty({ description: 'Service fee charged' })
  service: number;

  @ApiProperty({ description: 'Order total value' })
  total: number;

  @ApiProperty({ description: 'Order status' })
  status: OrderStatus;

  @ApiProperty({ description: 'Order date' })
  date: Date;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;

  @ApiProperty({
    description: 'Payment URL generated for the order',
    required: false,
    nullable: true,
  })
  paymentUrl?: string | null;

  @ApiProperty({
    description: 'Ambassador that promoted the order',
    required: false,
    nullable: true,
  })
  ambassadorId?: string | null;

  @ApiProperty({
    description: 'Items purchased within this order',
    type: [ActivityOrderItemDto],
  })
  items: ActivityOrderItemDto[];
}

export class ActivityAggregatedItemDto {
  @ApiProperty({ description: 'Sellable ID represented by this aggregate' })
  sellableId: string;

  @ApiProperty({ description: 'Sellable name', required: false })
  sellableName?: string;

  @ApiProperty({ description: 'Total quantity across all orders', example: 42 })
  totalQuantity: number;

  @ApiProperty({
    description: 'Total revenue across all orders',
    example: 12600,
  })
  totalRevenue: number;
}

export class ActivityOrdersResponseDto {
  @ApiProperty({ description: 'Activity ID' })
  activityId: string;

  @ApiProperty({
    description: 'Activity summary data',
    type: ActivitySummaryDto,
  })
  activity: ActivitySummaryDto | null;

  @ApiProperty({
    description: 'Orders placed for this activity',
    type: [ActivityOrderDto],
  })
  orders: ActivityOrderDto[];

  @ApiProperty({
    description: 'Aggregated sellable items across all orders for the activity',
    type: [ActivityAggregatedItemDto],
  })
  items: ActivityAggregatedItemDto[];
}
