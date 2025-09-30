import { ApiProperty } from '@nestjs/swagger';
import type { Order, OrderItem, OrderStatus } from '@prisma/client';

export class CreateOrderResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Order created successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Created order data',
    type: Object,
  })
  order: Order;
}

export class UpdateOrderResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Order updated successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Updated order data',
    type: Object,
  })
  order: Order;
}

export class OrderItemResponseDto {
  @ApiProperty({
    description: 'Order item ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  sellableId: string;

  @ApiProperty({
    description: 'Quantity',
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
    description: 'Sellable name',
    example: 'General Access Ticket',
  })
  sellableName: string;
}

export class OrderResponseDto {
  @ApiProperty({
    description: 'Order ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId: string;

  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Order amount',
    example: 100.5,
  })
  subtotal: number;

  @ApiProperty({
    description: 'Service description',
    example: 100.5,
  })
  service: number;

  @ApiProperty({
    description: 'Total order amount',
    example: 105.5,
  })
  total: number;

  @ApiProperty({
    description: 'Order date',
    example: '2024-01-01T00:00:00Z',
  })
  date: Date;

  @ApiProperty({
    description: 'Order status',
    example: 'pending',
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Ambassador ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  ambassadorId?: string;

  @ApiProperty({
    description: 'Checkout URL returned by the payment processor',
    example: 'https://checkout.mercadopago.com/123',
    required: false,
    nullable: true,
  })
  paymentUrl?: string | null;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-01-01T00:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Update date',
    example: '2024-01-01T00:00:00Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Order items',
    type: [OrderItemResponseDto],
    required: false,
  })
  items?: OrderItemResponseDto[];

  @ApiProperty({
    description: 'Activity',
  })
  activity?: any; //TODO REMOVE
}

export class OrderListResponseDto {
  @ApiProperty({
    description: 'List of orders',
    type: [OrderResponseDto],
  })
  orders: OrderResponseDto[];

  @ApiProperty({
    description: 'Total count of orders',
    example: 150,
  })
  total: number;
}
