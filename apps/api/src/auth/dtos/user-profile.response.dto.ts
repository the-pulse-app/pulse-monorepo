import { ApiProperty } from '@nestjs/swagger';
import type { User } from '@supabase/supabase-js';

export class AuthUserResponseDto {
  @ApiProperty({
    description: 'User ID',
    type: 'string',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User email address',
    type: 'string',
    format: 'email',
    example: 'user@example.com',
    nullable: true,
  })
  email: string | null;

  @ApiProperty({
    description: 'User role',
    type: 'string',
    example: 'authenticated',
    nullable: true,
  })
  role: string | null;

  @ApiProperty({
    description: 'User metadata',
    type: 'object',
    additionalProperties: true,
    properties: {
      name: { type: 'string', example: 'John Doe' },
      avatar_url: { type: 'string', example: 'https://example.com/avatar.jpg' },
    },
  })
  user_metadata: Record<string, unknown>;

  @ApiProperty({
    description: 'Application metadata',
    type: 'object',
    additionalProperties: true,
    properties: {
      provider: { type: 'string', example: 'email' },
    },
  })
  app_metadata: Record<string, unknown>;

  @ApiProperty({
    description: 'Timestamp when the user was created',
    type: 'string',
    format: 'date-time',
  })
  created_at: string;

  @ApiProperty({
    description: 'Timestamp when the user was last updated',
    type: 'string',
    format: 'date-time',
    nullable: true,
  })
  updated_at: string | null;

  @ApiProperty({
    description: 'Timestamp when the user was last signed in',
    type: 'string',
    format: 'date-time',
    nullable: true,
  })
  last_sign_in_at: string | null;

  @ApiProperty({
    description: 'Timestamp when the user confirmed their email',
    type: 'string',
    format: 'date-time',
    nullable: true,
  })
  email_confirmed_at: string | null;

  @ApiProperty({
    description: 'Timestamp when the user confirmed their phone',
    type: 'string',
    format: 'date-time',
    nullable: true,
  })
  phone_confirmed_at: string | null;

  @ApiProperty({
    description: 'Phone number',
    type: 'string',
    nullable: true,
    example: '+1234567890',
  })
  phone: string | null;

  constructor(user: User) {
    this.id = user.id;
    this.email = user.email ?? null;
    this.role = user.role ?? null;
    this.user_metadata = user.user_metadata;
    this.app_metadata = user.app_metadata;
    this.created_at = user.created_at;
    this.updated_at = user.updated_at ?? null;
    this.last_sign_in_at = user.last_sign_in_at ?? null;
    this.email_confirmed_at = user.email_confirmed_at ?? null;
    this.phone_confirmed_at = user.phone_confirmed_at ?? null;
    this.phone = user.phone ?? null;
  }
}
