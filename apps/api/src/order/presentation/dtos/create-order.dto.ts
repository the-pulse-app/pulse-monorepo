import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
  IsArray,
  ValidateNested,
  Min,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { Order } from '@prisma/client';
import { PaymentMethod } from '@/processors/domain/types/payment-method.type';

export class OrderItemDto {
  @ApiProperty({
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  sellableId: string;

  @ApiProperty({
    description: 'Schedule Slot ID (optional, for schedule-specific sellables)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  scheduleSlotId?: string;

  @ApiProperty({
    description: 'Quantity of the sellable item',
    example: 2,
    minimum: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateOrderRequestDto {
  @ApiProperty({
    description:
      'Organizer net amount after deducting the internal service fee',
    example: 2000,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  subtotal: number;

  @ApiProperty({
    description: 'Internal service fee deducted from the customer-facing total',
    example: 300,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  service: number;

  @ApiProperty({
    description: 'Customer-facing fixed total selected in checkout',
    example: 2300,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  total: number;

  @ApiProperty({
    description: 'Number of Pulse credits to apply to this order',
    example: 2,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  creditsUsed?: number;

  @ApiProperty({
    description: 'Payment method to initiate the checkout flow',
    example: PaymentMethod.MERCADOPAGO,
    enum: PaymentMethod,
    required: false,
    default: PaymentMethod.MERCADOPAGO,
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ApiProperty({
    description: 'Order date',
    example: '2024-01-01T00:00:00Z',
    required: false,
  })
  @IsOptional()
  date?: string;

  @ApiProperty({
    description: 'Array of sellable items with quantities',
    type: [OrderItemDto],
    example: [
      {
        sellableId: '123e4567-e89b-12d3-a456-426614174000',
        quantity: 2,
      },
      {
        sellableId: '456e7890-e89b-12d3-a456-426614174001',
        quantity: 1,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({
    description: 'Ambassador ID (optional)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  ambassadorId?: string;
}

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
