import { ApiProperty } from '@nestjs/swagger';

export class ActivityParticipantSummaryDto {
  @ApiProperty({
    description: 'User profile ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
    nullable: true,
  })
  name: string | null;

  @ApiProperty({
    description: 'User avatar URL',
    example: 'https://example.com/avatar.jpg',
    nullable: true,
  })
  avatar: string | null;

  @ApiProperty({
    description: 'User email',
    example: 'john@example.com',
    nullable: true,
  })
  email: string | null;

  @ApiProperty({
    description: 'Number of approved orders for the activity',
    example: 3,
  })
  orderCount: number;

  @ApiProperty({
    description: 'Total spent in approved orders (cents)',
    example: 25000,
  })
  totalSpent: number;

  @ApiProperty({
    description: 'Most recent approved order date',
    example: '2024-01-15T10:00:00.000Z',
    nullable: true,
  })
  lastOrderDate: Date | null;
}

export class ActivityParticipantsAdminResponseDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Total number of unique participants',
    example: 20,
  })
  totalParticipants: number;

  @ApiProperty({
    description: 'List of participant summaries',
    type: [ActivityParticipantSummaryDto],
  })
  participants: ActivityParticipantSummaryDto[];
}
