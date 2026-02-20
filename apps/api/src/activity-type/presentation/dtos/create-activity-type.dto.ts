import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateActivityTypeRequestDto {
  @ApiProperty({
    description: 'Activity type name',
    example: 'Group Classes',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}

export class CreateActivityTypeResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({
    description: 'Created activity type data',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Group Classes',
      createdAt: '2023-12-01T10:00:00.000Z',
      updatedAt: '2023-12-01T10:00:00.000Z',
    },
  })
  activityType: {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  };
}
