import { ApiProperty } from '@nestjs/swagger';

export class ReviewResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 5, type: Number })
  rating: number;

  @ApiProperty({ example: 'Muy buena actividad, la recomiendo totalmente.' })
  comment: string;

  // ✅ IMPORTANTE: definir el tipo de los items
  @ApiProperty({ type: [String], example: [] })
  media: string[];

  @ApiProperty({ example: 'Juan Pérez' })
  userName: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  activityId: string;

  // ✅ IMPORTANTE: Date-time como string en OpenAPI
  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-01-07T12:00:00.000Z',
  })
  createdAt: Date;
}

export class ReviewListResponseDto {
  @ApiProperty({ type: [ReviewResponseDto] })
  reviews: ReviewResponseDto[];
}
