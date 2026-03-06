import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class StartImpersonationRequestDto {
  @ApiProperty({
    description: 'Organizer profile ID to impersonate',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  organizerId: string;

  @ApiPropertyOptional({
    description: 'Optional reason for audit trail',
    maxLength: 250,
  })
  @IsOptional()
  @IsString()
  @MaxLength(250)
  reason?: string;
}

export class StartImpersonationResponseDto {
  @ApiProperty({
    description: 'Signed impersonation token',
  })
  token: string;

  @ApiProperty({
    description: 'Token expiration as ISO string',
    example: '2026-03-05T20:00:00.000Z',
  })
  expiresAt: string;

  @ApiProperty({
    description: 'Organizer profile ID being impersonated',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  organizerId: string;

  @ApiProperty({
    description: 'Target user ID for the impersonated organizer profile',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  effectiveUserId: string;
}
