import { ApiProperty } from '@nestjs/swagger';
import { UserProfile, UserProfileType } from '@prisma/client';

export class ProfileSerializer implements Partial<UserProfile> {
  @ApiProperty({
    description: 'The unique identifier of the profile',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  id: string;

  @ApiProperty({
    description: 'The ID of the auth user this profile belongs to',
    example: 'auth0|123456789',
  })
  userId: string;

  @ApiProperty({
    enum: UserProfileType,
    description: 'The type of profile',
    example: 'customer',
  })
  type: UserProfileType;

  @ApiProperty({
    description: 'The name of the profile owner',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'Avatar URL for the profile',
    example: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
    required: false,
    nullable: true,
  })
  avatar?: string | null;

  @ApiProperty({
    description: 'When the profile was created',
    example: '2024-03-14T12:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'When the profile was last updated',
    example: '2024-03-14T12:00:00Z',
  })
  updatedAt: Date;
}
