import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  Min,
  Max,
  IsString,
  IsNotEmpty,
  MinLength,
  IsOptional,
  IsArray,
  ArrayMaxSize,
  IsUUID,
} from 'class-validator';

export class CreateReviewRequestDto {
  @ApiProperty({
    description: 'Rating from 1 to 5',
    example: 5,
  })
  @IsInt({ message: 'Rating must be an integer' })
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating must be at most 5' })
  @IsNotEmpty({ message: 'Rating is required' })
  rating: number;

  @ApiProperty({
    description: 'Review comment (min 10 characters)',
    example: 'Muy buena actividad, la recomiendo totalmente.',
  })
  @IsString({ message: 'Comment must be a string' })
  @MinLength(10, {
    message: 'Comment must be at least 10 characters long',
  })
  @IsNotEmpty({ message: 'Comment is required' })
  comment: string;

  // ✅ FIX IMPORTANTE PARA SWAGGER / ORVAL
  @ApiPropertyOptional({
    description: 'Media URLs (MVP: max 1 photo)',
    type: [String],
    example: ['https://example.com/photo.jpg'],
  })
  @IsOptional()
  @IsArray({ message: 'Media must be an array' })
  @ArrayMaxSize(1, {
    message: 'Media can contain at most 1 item',
  })
  @IsString({
    each: true,
    message: 'Each media item must be a string',
  })
  media?: string[];

  @ApiProperty({
    description: 'Activity ID being reviewed',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty({ message: 'Activity ID is required' })
  @IsUUID(4, {
    message: 'Activity ID must be a valid UUID',
  })
  activityId: string;
}
