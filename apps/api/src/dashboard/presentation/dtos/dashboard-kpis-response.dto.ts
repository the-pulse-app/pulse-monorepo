import { ApiProperty } from '@nestjs/swagger';

export class DashboardKpisResponseDto {
  @ApiProperty({
    description: 'Total revenue from approved orders (in cents)',
    example: 125000,
  })
  totalRevenue: number;

  @ApiProperty({
    description: 'Count of active experiences',
    example: 12,
  })
  activeExperiences: number;

  @ApiProperty({
    description: 'Number of unique participants with approved orders',
    example: 256,
  })
  totalParticipants: number;

  @ApiProperty({
    description: 'Count of experiences with startDate within current month',
    example: 3,
  })
  upcomingThisMonth: number;

  @ApiProperty({
    description: 'Average rating across reviews for the organizer',
    example: 4.6,
  })
  averageRating: number;

  @ApiProperty({
    description: 'Total number of reviews for the organizer',
    example: 156,
  })
  reviewsCount: number;
}
