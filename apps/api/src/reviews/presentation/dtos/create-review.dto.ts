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
  @IsInt({ message: 'La calificación tiene que ser un número entero' })
  @Min(1, { message: 'La calificación tiene que ser como mínimo 1' })
  @Max(5, { message: 'La calificación tiene que ser como máximo 5' })
  @IsNotEmpty({ message: 'La calificación es obligatoria' })
  rating: number;

  @ApiProperty({
    description: 'Review comment (min 10 characters)',
    example: 'Muy buena actividad, la recomiendo totalmente.',
  })
  @IsString({ message: 'El comentario tiene que ser un texto' })
  @MinLength(10, {
    message: 'El comentario tiene que tener al menos 10 caracteres',
  })
  @IsNotEmpty({ message: 'El comentario es obligatorio' })
  comment: string;

  // ✅ FIX IMPORTANTE PARA SWAGGER / ORVAL
  @ApiPropertyOptional({
    description: 'Media URLs (MVP: max 1 photo)',
    type: [String],
    example: ['https://example.com/photo.jpg'],
  })
  @IsOptional()
  @IsArray({ message: 'El contenido multimedia tiene que ser una lista' })
  @ArrayMaxSize(1, {
    message: 'Como máximo podés enviar 1 archivo multimedia',
  })
  @IsString({
    each: true,
    message: 'Cada elemento multimedia tiene que ser un texto',
  })
  media?: string[];

  @ApiProperty({
    description: 'Activity ID being reviewed',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la actividad es obligatorio' })
  @IsUUID(4, {
    message: 'El ID de la actividad tiene que ser un UUID válido',
  })
  activityId: string;
}
