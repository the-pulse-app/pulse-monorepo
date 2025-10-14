import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsNumber, Min } from 'class-validator';

export class UpdateScheduleSlotRequestDto {
  @ApiProperty({
    description: 'Whether the slot is active',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Maximum occupancy for this slot',
    example: 20,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxOccupancy?: number;

  @ApiProperty({
    description: 'Available occupancy for this slot',
    example: 15,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  availableOccupancy?: number;
}

export class UpdateScheduleSlotResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Schedule slot updated successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Updated schedule slot',
  })
  slot: any;
}

export class DeleteScheduleSlotResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Schedule slot deleted successfully',
  })
  message: string;
}
