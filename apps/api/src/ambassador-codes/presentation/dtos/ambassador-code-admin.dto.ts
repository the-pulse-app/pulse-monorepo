import { ApiProperty } from '@nestjs/swagger';
import { DiscountType } from '@prisma/client';

export class AmbassadorCodeActivityDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Activity title',
    example: 'Clases de Salsa',
  })
  title: string;

  @ApiProperty({
    description: 'Organizer profile ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  organizerId: string;
}

export class AmbassadorCodeUserDto {
  @ApiProperty({
    description: 'User profile ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User name',
    example: 'Lucia Gomez',
  })
  name?: string | null;

  @ApiProperty({
    description: 'User avatar URL',
    example: 'https://example.com/avatar.jpg',
  })
  avatar?: string | null;

  @ApiProperty({
    description: 'User auth ID',
    example: 'auth_123',
  })
  userId: string;
}

export class AmbassadorCodeAdminDto {
  @ApiProperty({
    description: 'Ambassador code ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Ambassador code',
    example: 'PULSE-AMB-2026',
  })
  code: string;

  @ApiProperty({
    description: 'Discount type',
    enum: DiscountType,
  })
  discountType: DiscountType;

  @ApiProperty({
    description: 'Discount value (percent or flat amount in cents)',
    required: false,
    example: 10,
  })
  discountValue?: number | null;

  @ApiProperty({
    description: 'Whether the code is active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Invalidation timestamp, if any',
    required: false,
    example: '2026-02-01T00:00:00.000Z',
  })
  invalidatedAt?: Date | null;

  @ApiProperty({
    description: 'Expiration timestamp, if any',
    required: false,
    example: '2026-03-01T00:00:00.000Z',
  })
  expiresAt?: Date | null;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2026-02-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Activity details',
    type: AmbassadorCodeActivityDto,
  })
  activity: AmbassadorCodeActivityDto;

  @ApiProperty({
    description: 'Ambassador profile',
    type: AmbassadorCodeUserDto,
  })
  ambassador: AmbassadorCodeUserDto;

  @ApiProperty({
    description: 'User who created the code',
    type: AmbassadorCodeUserDto,
  })
  createdBy: AmbassadorCodeUserDto;
}

export class AmbassadorCodeAdminListResponseDto {
  @ApiProperty({
    description: 'List of ambassador codes',
    type: [AmbassadorCodeAdminDto],
  })
  codes: AmbassadorCodeAdminDto[];
}
