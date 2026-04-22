import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrganizationCategoryDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
}

export class OrganizationRatingDto {
  @ApiProperty({ nullable: true, type: Number })
  average: number | null;

  @ApiProperty()
  count: number;
}

export class OrganizationProfileResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;

  @ApiProperty({
    description:
      'Owner UserProfile ID — use as `organizerId` when querying activities/reviews',
  })
  ownerId: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  avatar?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  address?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  description?: string | null;

  @ApiPropertyOptional({
    type: Object,
    example: {
      instagram: 'https://instagram.com/org',
      facebook: 'https://facebook.com/org',
    },
    nullable: true,
  })
  socialLinks?: Record<string, string> | null;

  @ApiPropertyOptional({ type: OrganizationCategoryDto, nullable: true })
  favoriteCategory: OrganizationCategoryDto | null;

  @ApiProperty({ type: OrganizationRatingDto })
  rating: OrganizationRatingDto;
}
