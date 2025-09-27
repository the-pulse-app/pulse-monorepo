import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsUUID, IsDateString } from 'class-validator';
import type { Order } from '@prisma/client';

export class UpdateOrderRequestDto {
  @ApiProperty({
    description: 'Order amount',
    example: 100.50,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiProperty({
    description: 'Service description',
    example: 'Activity registration',
    required: false,
  })
  @IsOptional()
  @IsString()
  service?: string;

  @ApiProperty({
    description: 'Total order amount',
    example: 105.50,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  total?: number;

  @ApiProperty({
    description: 'Order date',
    example: '2024-01-01T00:00:00Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  date?: Date;

  @ApiProperty({
    description: 'Ambassador ID (optional)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  ambassadorId?: string;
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