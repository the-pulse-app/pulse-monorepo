import { IsEnum, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserProfileType, UserProfileStatus } from '@prisma/client';

export class UpdateProfileDto {
  @ApiProperty({
    enum: ['customer', 'ambassador', 'organizer', 'owner', 'admin'],
    description: 'The type of profile',
    example: 'customer',
    required: false,
  })
  @IsEnum(['customer', 'ambassador', 'organizer', 'owner', 'admin'] as const, {
    message:
      'Type must be either customer, ambassador, organizer, owner, or admin',
  })
  @IsOptional()
  type?: UserProfileType;

  @ApiProperty({
    description: 'The name of the profile owner',
    example: 'John Doe',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Avatar URL for the profile (Unsplash placeholder)',
    example: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
    required: false,
  })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiProperty({
    enum: ['active', 'inactive', 'pending', 'suspended'],
    description: 'The status of the profile',
    example: 'active',
    required: false,
  })
  @IsEnum(['active', 'inactive', 'pending', 'suspended'] as const, {
    message: 'Status must be either active, inactive, pending, or suspended',
  })
  @IsOptional()
  status?: UserProfileStatus;
}
