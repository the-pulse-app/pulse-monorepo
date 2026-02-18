import { ApiProperty } from '@nestjs/swagger';

export class OrderItemTransferLogDto {
  @ApiProperty({
    description: 'Transfer log ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Ticket (order item) ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  orderItemId: string;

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

export class OrderItemTransferLogListResponseDto {
  @ApiProperty({
    description: 'Chronological list of transfers',
    type: [OrderItemTransferLogDto],
  })
  transfers: OrderItemTransferLogDto[];

  @ApiProperty({
    description: 'Total transfer records',
    example: 2,
  })
  total: number;
}
