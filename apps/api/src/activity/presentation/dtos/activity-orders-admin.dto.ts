import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';

export class ActivityOrderUserDto {
  @ApiProperty({
    description: 'User profile ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
    nullable: true,
  })
  name: string | null;

  @ApiProperty({
    description: 'User avatar URL',
    example: 'https://example.com/avatar.jpg',
    nullable: true,
  })
  avatar: string | null;

  @ApiProperty({
    description: 'Auth user ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId: string;
}

export class ActivityOrderSellableDto {
  @ApiProperty({
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Sellable name',
    example: 'VIP Access',
  })
  name: string;

  @ApiProperty({
    description: 'Sellable type',
    example: 'access',
  })
  type: string;
}

export class ActivityOrderItemAdminDto {
  @ApiProperty({
    description: 'Order item ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Quantity purchased',
    example: 2,
  })
  quantity: number;

  @ApiProperty({
    description: 'Unit price in cents',
    example: 5000,
  })
  unitPrice: number;

  @ApiProperty({
    description: 'Total price in cents',
    example: 10000,
  })
  totalPrice: number;

  @ApiProperty({
    description: 'Sellable information',
    type: ActivityOrderSellableDto,
  })
  sellable: ActivityOrderSellableDto;
}

export class ActivityOrderAdminDto {
  @ApiProperty({
    description: 'Order ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Order subtotal in cents',
    example: 10000,
  })
  subtotal: number;

  @ApiProperty({
    description: 'Service fee in cents',
    example: 500,
  })
  service: number;

  @ApiProperty({
    description: 'Total amount in cents',
    example: 10500,
  })
  total: number;

  @ApiProperty({
    description: 'Order status',
    enum: OrderStatus,
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Order date',
    example: '2024-01-15T10:00:00.000Z',
  })
  date: Date;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-01-15T10:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2024-01-15T10:00:00.000Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who placed the order',
    type: ActivityOrderUserDto,
  })
  user: ActivityOrderUserDto;

  @ApiProperty({
    description: 'Order items',
    type: [ActivityOrderItemAdminDto],
  })
  items: ActivityOrderItemAdminDto[];
}

export class ActivityOrdersAdminResponseDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Activity title',
    example: 'Adventure Hiking Tour',
  })
  activityTitle: string;

  @ApiProperty({
    description: 'Total number of approved orders',
    example: 25,
  })
  totalOrders: number;

  @ApiProperty({
    description: 'Total revenue from approved orders in cents',
    example: 125000,
  })
  totalRevenue: number;

  @ApiProperty({
    description: 'Number of unique participants',
    example: 20,
  })
  participantCount: number;

  @ApiProperty({
    description: 'List of approved orders',
    type: [ActivityOrderAdminDto],
  })
  orders: ActivityOrderAdminDto[];
}
