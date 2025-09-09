import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserProfileType } from '@prisma/client';

// Custom type excluding 'admin' from UserProfileType
type AllowedProfileTypes = UserProfileType;

export class CreateProfileDto {
  @ApiProperty({
    enum: ['customer', 'ambassador', 'organizer', 'owner'],
    description:
      'The type of profile to create. For admin routes, this will be overridden.',
    example: 'customer',
  })
  @IsEnum(['customer', 'ambassador', 'organizer', 'owner', 'admin'] as const, {
    message: 'Type must be either customer, ambassador, organizer, or owner',
  })
  @IsNotEmpty()
  type: AllowedProfileTypes;

  @ApiProperty({
    description: 'The name of the profile owner',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description:
      'The ID of the auth user to create the profile for. Only used in admin routes.',
    example: 'auth0|123456789',
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  userId?: string;
}
