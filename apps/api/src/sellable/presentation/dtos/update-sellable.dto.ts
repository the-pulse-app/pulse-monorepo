import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsBoolean,
  Min,
} from 'class-validator';
import { SellableType } from '@prisma/client';

export class UpdateSellableRequestDto {
  @ApiProperty({
    description: 'Sellable type',
    example: 'access',
    enum: SellableType,
    required: false,
  })
  @IsEnum(SellableType, {
    message:
      'Type must be one of: access, merch, food, parking, insurance, equipment',
  })
  @IsOptional()
  type?: SellableType;

  @ApiProperty({
    description: 'Sellable name',
    example: 'VIP Access Ticket',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Sellable description',
    example: 'Premium access with exclusive amenities',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Sellable image URL',
    example: 'https://example.com/vip-ticket-image.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({
    description: 'Price in integer format (cents)',
    example: 10000,
    minimum: 0,
    required: false,
  })
  @IsNumber()
  @Min(0, { message: 'Price cannot be negative' })
  @IsOptional()
  price?: number;

  @ApiProperty({
    description: 'Available quantity',
    example: 50,
    minimum: 0,
    required: false,
  })
  @IsNumber()
  @Min(0, { message: 'Quantity cannot be negative' })
  @IsOptional()
  quantity?: number;

  @ApiProperty({
    description: 'Whether the sellable is transferable',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  transferable?: boolean;

  @ApiProperty({
    description: 'Whether the sellable is visible to public',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  visible?: boolean;

  @ApiProperty({
    description:
      'Whether the sellable is linked to multiple schedules (stock managed per slot)',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  linkedToSchedules?: boolean;

  @ApiProperty({
    description:
      'Whether this sellable is a free claimable ticket (one per user per event)',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isClaimableFree?: boolean;

  @ApiProperty({
    description: 'Minimum quantity per purchase',
    example: 1,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1, { message: 'Minimum quantity cannot be less than 1' })
  @IsOptional()
  minQuantity?: number;

  @ApiProperty({
    description: 'Maximum quantity per purchase',
    example: 2,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1, { message: 'Maximum quantity cannot be less than 1' })
  @IsOptional()
  maxQuantity?: number;

  @ApiProperty({
    description: 'Step increment for quantity selection',
    example: 1,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1, { message: 'Step cannot be less than 1' })
  @IsOptional()
  step?: number;
}

export class UpdateSellableResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({
    description: 'Updated sellable data',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      activityId: '123e4567-e89b-12d3-a456-426614174000',
      type: 'access',
      name: 'VIP Access Ticket',
      description: 'Premium access with exclusive amenities',
      image: 'https://example.com/vip-ticket-image.jpg',
      price: 100.0,
      quantity: 50,
      minQuantity: 1,
      maxQuantity: 2,
      step: 1,
      transferable: true,
      visible: true,
      createdAt: '2023-12-01T10:00:00.000Z',
      updatedAt: '2023-12-01T11:00:00.000Z',
    },
  })
  sellable: {
    id: string;
    activityId: string;
    type: SellableType;
    name: string;
    description: string | null;
    image: string | null;
    price: number;
    quantity: number;
    minQuantity: number;
    maxQuantity: number;
    step: number;
    transferable: boolean;
    visible: boolean;
    linkedToSchedules: boolean;
    isClaimableFree: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
}
