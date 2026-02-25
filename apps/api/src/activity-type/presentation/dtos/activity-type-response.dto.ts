import { ApiProperty } from '@nestjs/swagger';

export class ActivityTypeResponseDto {
  @ApiProperty({ description: 'Activity type ID' })
  id: string;

  @ApiProperty({ description: 'Activity type name' })
  name: string;

  @ApiProperty({ description: 'Creation date' })
  createdAt: string;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: string;
}

export class ActivityTypeListResponseDto {
  @ApiProperty({
    description: 'List of activity types',
    type: [ActivityTypeResponseDto],
  })
  activityTypes: ActivityTypeResponseDto[];
}
