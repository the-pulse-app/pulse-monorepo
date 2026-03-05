import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class ClaimFreeTicketRequestDto {
  @ApiProperty({
    description: 'Claimable free sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  sellableId: string;

  @ApiProperty({
    description: 'Schedule slot ID (optional, for schedule-linked sellables)',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174111',
  })
  @IsOptional()
  @IsUUID()
  scheduleSlotId?: string;
}

export class ClaimFreeTicketStatusResponseDto {
  @ApiProperty({ example: true })
  hasClaimableFreeTicket: boolean;

  @ApiProperty({
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  sellableId?: string;

  @ApiProperty({ example: false })
  alreadyClaimed: boolean;

  @ApiProperty({ required: false, example: 100 })
  remainingStock?: number;

  @ApiProperty({
    required: false,
    enum: ['NO_TICKET', 'ALREADY_CLAIMED', 'SOLD_OUT', 'NOT_VISIBLE'],
  })
  reason?: 'NO_TICKET' | 'ALREADY_CLAIMED' | 'SOLD_OUT' | 'NOT_VISIBLE';
}
