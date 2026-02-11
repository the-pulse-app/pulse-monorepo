import { ApiProperty } from '@nestjs/swagger';
import { DiscountType } from '@prisma/client';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { AmbassadorCodeAdminDto } from '@/ambassador-codes/presentation/dtos/ambassador-code-admin.dto';

export class CreateAmbassadorCodeRequestDto {
  @ApiProperty({
    description: 'Ambassador email address',
    example: 'ambassador@pulse.com',
    format: 'email',
  })
  @IsEmail()
  ambassadorEmail: string;

  @ApiProperty({
    description: 'Ambassador code',
    example: 'PULSE-AMB-2026',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    description: 'Discount type',
    enum: DiscountType,
  })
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
  discountValue?: number | null;

  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  activityId: string;

  @ApiProperty({
    description: 'Whether the code is active',
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Expiration timestamp',
    required: false,
    example: '2026-03-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  expiresAt?: string | null;
}

export class CreateAmbassadorCodeResponseDto {
  @ApiProperty({
    description: 'Created ambassador code',
    type: AmbassadorCodeAdminDto,
  })
  code: AmbassadorCodeAdminDto;
}
