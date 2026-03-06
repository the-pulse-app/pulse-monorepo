import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsObject,
  IsUUID,
  IsBoolean,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrganizationDto {
  @ApiProperty({
    description: 'The name of the organization',
    example: 'Mountain Adventures Club',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Organization avatar/logo URL',
    example: 'https://example.com/avatar.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiProperty({
    description: 'Contact phone number',
    example: '+1234567890',
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: 'Contact email address',
    example: 'contact@mountainadventures.com',
    required: false,
  })
  @IsEmail()
  @IsOptional()
  contactEmail?: string;

  @ApiProperty({
    description: 'Organization website URL',
    example: 'https://mountainadventures.com',
    required: false,
  })
  @IsString()
  @IsOptional()
  website?: string;

  @ApiProperty({
    description: 'Organization physical address',
    example: '123 Mountain View St, Colorado, USA',
    required: false,
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({
    description: 'Organization description',
    example:
      'We organize outdoor adventures and mountain activities for all skill levels.',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description:
      'Whether bank transfer payments are enabled for this organizer',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  bankTransferEnabled?: boolean;

  @ApiProperty({
    description: 'Markdown instructions for bank transfers',
    example: '**Alias:** pulse.organizer\n\nEnviar comprobante luego del pago.',
    required: false,
  })
  @IsString()
  @IsOptional()
  bankTransferInstructionsMarkdown?: string;

  @ApiProperty({
    description: 'Social media links',
    example: {
      instagram: 'https://instagram.com/mountainadventures',
      facebook: 'https://facebook.com/mountainadventures',
      twitter: 'https://twitter.com/mountainadventures',
    },
    required: false,
  })
  @IsObject()
  @IsOptional()
  socialLinks?: Record<string, string>;

  @ApiProperty({
    description: 'Favorite category ID for the organization',
    example: 'uuid-category-id',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  favoriteCategoryId?: string;
}
