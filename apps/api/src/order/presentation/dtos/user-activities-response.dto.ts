import { ApiProperty } from '@nestjs/swagger';

export class UserActivitySummaryDto {
  @ApiProperty({ description: 'Activity ID' })
  activityId: string;

  @ApiProperty({
    description: 'Activity title',
    required: false,
    nullable: true,
  })
  activityTitle?: string | null;

  @ApiProperty({
    description: 'Activity banner image',
    required: false,
    nullable: true,
  })
  activityBanner?: string | null;

  @ApiProperty({
    description: 'Activity start date',
    required: false,
    nullable: true,
  })
  startDate?: Date | null;

  @ApiProperty({
    description: 'Activity end date',
    required: false,
    nullable: true,
  })
  endDate?: Date | null;

  @ApiProperty({
    description: 'Activity location name',
    required: false,
    nullable: true,
  })
  locationName?: string | null;

  @ApiProperty({
    description: 'Number of orders for this activity',
    example: 2,
  })
  orderCount: number;

  @ApiProperty({
    description: 'Total amount spent on this activity',
    example: 15000,
  })
  totalAmount: number;
}

export class UserActivitiesResponseDto {
  @ApiProperty({
    description: 'List of user activities',
    type: [UserActivitySummaryDto],
  })
  activities: UserActivitySummaryDto[];

  @ApiProperty({
    description: 'Total number of activities',
    example: 5,
  })
  total: number;
}
