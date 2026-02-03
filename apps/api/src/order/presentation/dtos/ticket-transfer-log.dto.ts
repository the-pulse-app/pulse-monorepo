import { ApiProperty } from '@nestjs/swagger';

export class TicketTransferLogDto {
  @ApiProperty({
    description: 'Transfer log ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Ticket (order item) ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  ticketId: string;

  @ApiProperty({ format: 'uuid' })
  fromUserId: string;

  @ApiProperty({ format: 'uuid' })
  toUserId: string;

  @ApiProperty({
    description: 'Transfer timestamp (ISO)',
    example: '2026-01-29T12:34:56.000Z',
  })
  transferredAt: string;
}

export class TicketTransferLogListResponseDto {
  @ApiProperty({
    description: 'Chronological list of transfers',
    type: [TicketTransferLogDto],
  })
  transfers: TicketTransferLogDto[];

  @ApiProperty({
    description: 'Total transfer records',
    example: 2,
  })
  total: number;
}
