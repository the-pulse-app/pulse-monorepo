import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsEnum,
  IsNumber,
  IsBoolean,
  Min,
} from 'class-validator';
import { SellableType } from '@prisma/client';

export class CreateSellableRequestDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la actividad es obligatorio' })
  @IsUUID(4, { message: 'El ID de la actividad tiene que ser un UUID válido' })
  activityId: string;

  @ApiProperty({
    description: 'Schedule ID (optional, only for ACCESS type sellables)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4, { message: 'El ID del horario tiene que ser un UUID válido' })
  scheduleId?: string;

  @ApiProperty({
    description: 'Sellable type',
    example: 'access',
    enum: SellableType,
  })
  @IsEnum(SellableType, {
    message:
      'El tipo tiene que ser uno de estos valores: access, merch, food, parking, insurance, equipment',
  })
  @IsNotEmpty({ message: 'El tipo es obligatorio' })
  type: SellableType;

  @ApiProperty({
    description: 'Sellable name',
    example: 'General Access Ticket',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  name: string;

  @ApiProperty({
    description: 'Sellable description',
    example: 'Access to all event areas with standard amenities',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Sellable image URL',
    example: 'https://example.com/ticket-image.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({
    description: 'Price in integer format (cents)',
    example: 5000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0, { message: 'El precio no puede ser negativo' })
  price: number;

  @ApiProperty({
    description: 'Available quantity',
    example: 100,
    minimum: 0,
  })
  @IsNumber()
  @Min(0, { message: 'La cantidad no puede ser negativa' })
  quantity: number;

  @ApiProperty({
    description: 'Whether the sellable is transferable',
    example: false,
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
  @Min(1, { message: 'La cantidad mínima no puede ser menor a 1' })
  @IsOptional()
  minQuantity?: number;

  @ApiProperty({
    description: 'Maximum quantity per purchase',
    example: 2,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1, { message: 'La cantidad máxima no puede ser menor a 1' })
  @IsOptional()
  maxQuantity?: number;

  @ApiProperty({
    description: 'Step increment for quantity selection',
    example: 1,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1, { message: 'El paso no puede ser menor a 1' })
  @IsOptional()
  step?: number;
}

export class CreateSellableResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({
    description: 'Created sellable data',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      activityId: '123e4567-e89b-12d3-a456-426614174000',
      type: 'access',
      name: 'General Access Ticket',
      description: 'Access to all event areas with standard amenities',
      image: 'https://example.com/ticket-image.jpg',
      price: 50.0,
      quantity: 100,
      minQuantity: 1,
      maxQuantity: 2,
      step: 1,
      transferable: false,
      visible: true,
      createdAt: '2023-12-01T10:00:00.000Z',
      updatedAt: '2023-12-01T10:00:00.000Z',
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
