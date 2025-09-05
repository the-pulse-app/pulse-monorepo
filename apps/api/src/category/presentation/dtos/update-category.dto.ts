import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class UpdateCategoryRequestDto {
  @ApiProperty({
    description: 'Category name',
    example: 'Updated Sports',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'Category banner',
    example: 'https://example.com/banner.jpg',
  })
  @IsString()
  @IsNotEmpty()
  banner: string;
}

export class UpdateCategoryResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({
    description: 'Updated category data',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Updated Sports',
      createdAt: '2023-12-01T10:00:00.000Z',
      updatedAt: '2023-12-01T10:30:00.000Z',
    },
  })
  category: {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  };
}
