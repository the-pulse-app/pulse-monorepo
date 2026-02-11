import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsEnum,
  IsInt,
  Min,
  IsDateString,
} from 'class-validator';
import { DiscountType } from '@prisma/client';

export class CreateAmbassadorCodeRequestDto {
  @ApiProperty({
    description: 'Activity UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  activityId: string;

  @ApiProperty({
    description: 'Ambassador profile UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  ambassadorId: string;

  @ApiProperty({
    description: 'Ambassador code',
    example: 'PULSE-AMB-2026',
  })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({
    description: 'Discount type',
    enum: DiscountType,
  })
  @IsNotEmpty()
  @IsEnum(DiscountType)
  discountType: DiscountType;

  @ApiProperty({
    description: 'Discount value (percent or flat amount in cents)',
    required: false,
    example: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  discountValue?: number;

  @ApiProperty({
    description: 'Expiration timestamp',
    required: false,
    example: '2026-03-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class CreateAmbassadorCodeResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Ambassador code created successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Created ambassador code ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  ambassadorCodeId: string;
}
