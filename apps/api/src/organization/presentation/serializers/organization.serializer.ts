import { ApiProperty } from '@nestjs/swagger';
import { Organization, UserProfileStatus } from '@prisma/client';

export class OrganizationSerializer implements Partial<Organization> {
  @ApiProperty({
    description: 'Unique identifier for the organization',
    example: 'uuid-string',
  })
  id: string;

  @ApiProperty({
    description: 'Organization name',
    example: 'Mountain Adventures Club',
  })
  name: string;

  @ApiProperty({
    description: 'Owner user profile ID',
    example: 'uuid-string',
  })
  ownerId: string;

  @ApiProperty({
    description: 'Organization status',
    enum: UserProfileStatus,
    example: 'active',
  })
  status: UserProfileStatus;

  @ApiProperty({
    description: 'Organization avatar/logo URL',
    example: 'https://example.com/avatar.jpg',
    required: false,
  })
  avatar?: string;

  @ApiProperty({
    description: 'Contact phone number',
    example: '+1234567890',
    required: false,
  })
  phone?: string;

  @ApiProperty({
    description: 'Contact email address',
    example: 'contact@mountainadventures.com',
    required: false,
  })
  contactEmail?: string;

  @ApiProperty({
    description: 'Organization website URL',
    example: 'https://mountainadventures.com',
    required: false,
  })
  website?: string;

  @ApiProperty({
    description: 'Organization physical address',
    example: '123 Mountain View St, Colorado, USA',
    required: false,
  })
  address?: string;

  @ApiProperty({
    description: 'Organization description',
    example:
      'We organize outdoor adventures and mountain activities for all skill levels.',
    required: false,
  })
  description?: string;

  @ApiProperty({
    description: 'Whether bank transfer is enabled for this organization',
    example: false,
  })
  bankTransferEnabled: boolean;

  @ApiProperty({
    description: 'Markdown instructions for bank transfers',
    required: false,
    nullable: true,
  })
  bankTransferInstructionsMarkdown?: string | null;

  @ApiProperty({
    description: 'Social media links',
    example: {
      instagram: 'https://instagram.com/mountainadventures',
      facebook: 'https://facebook.com/mountainadventures',
      twitter: 'https://twitter.com/mountainadventures',
    },
    required: false,
  })
  socialLinks?: Record<string, string>;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  updatedAt: Date;
}
