import { ApiProperty } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({
    description: 'Category ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Category name',
    example: 'Sports',
  })
  name: string;

  @ApiProperty({
    description: 'Category banner',
    example: 'https://example.com/banner.jpg',
  })
  banner?: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2023-12-01T10:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2023-12-01T10:00:00.000Z',
  })
  updatedAt: Date;
}

export class CategoryListResponseDto {
  @ApiProperty({
    description: 'List of categories',
    type: [CategoryResponseDto],
  })
  categories: CategoryResponseDto[];
}
