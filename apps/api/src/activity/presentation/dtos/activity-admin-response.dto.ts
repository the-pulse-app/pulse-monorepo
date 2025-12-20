import { ApiProperty } from '@nestjs/swagger';
import { ActivityResponseDto } from './activity-response.dto';

export class ActivityAdminSummaryDto {
  @ApiProperty({
    description: 'Number of unique participants with approved orders',
    example: 25,
  })
  participantCount: number;

  @ApiProperty({
    description: 'Total revenue from approved orders (in cents)',
    example: 125000,
  })
  totalRevenue: number;

  @ApiProperty({
    description: 'Number of approved orders',
    example: 30,
  })
  approvedOrdersCount: number;

  @ApiProperty({
    description: 'Total number of orders (all statuses)',
    example: 35,
  })
  totalOrdersCount: number;

  @ApiProperty({
    description: 'Occupation percentage (sold vs available capacity)',
    example: 75.5,
    minimum: 0,
    maximum: 100,
  })
  occupationPercentage: number;
}

export class ActivityAdminResponseDto extends ActivityResponseDto {
  @ApiProperty({
    description: 'Activity statistics and aggregated data',
    type: ActivityAdminSummaryDto,
  })
  summary: ActivityAdminSummaryDto;
}

export class ActivityAdminListResponseDto {
  @ApiProperty({
    description: 'List of activities with admin data',
    type: [ActivityAdminResponseDto],
  })
  activities: ActivityAdminResponseDto[];
}
