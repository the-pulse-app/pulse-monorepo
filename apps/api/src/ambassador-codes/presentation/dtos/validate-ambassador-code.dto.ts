import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { DiscountType } from '@prisma/client';

export class ValidateAmbassadorCodeRequestDto {
  @ApiProperty({
    description: 'Activity UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  activityId: string;

  @ApiProperty({
    description: 'Ambassador code to validate',
    example: 'PULSE-AMB-2026',
  })
  @IsNotEmpty()
  @IsString()
  code: string;
}

export class ValidateAmbassadorCodeResponseDto {
  @ApiProperty({
    description: 'Whether the code is valid for the activity',
    example: true,
  })
  valid: boolean;

  @ApiProperty({
    description: 'Validation result message',
    example: 'Code is valid',
  })
  message: string;

  @ApiProperty({
    description: 'Ambassador code ID',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  ambassadorCodeId?: string;

  @ApiProperty({
    description: 'Ambassador profile ID',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  ambassadorId?: string;

  @ApiProperty({
    description: 'Discount type to apply',
    enum: DiscountType,
    required: false,
  })
  discountType?: DiscountType;

  @ApiProperty({
    description: 'Discount value (percent or flat amount in cents)',
    required: false,
    example: 10,
  })
  discountValue?: number | null;

  @ApiProperty({
    description: 'Expiration timestamp, if any',
    required: false,
    example: '2026-03-01T00:00:00.000Z',
  })
  expiresAt?: Date | null;
}
