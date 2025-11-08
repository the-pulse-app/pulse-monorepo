import { ApiProperty } from '@nestjs/swagger';

export class ScannedTicketDetailsDto {
  @ApiProperty({
    description: 'Order UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  orderId: string;

  @ApiProperty({
    description: 'Order item UUID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  orderItemId: string;

  @ApiProperty({
    description: 'Sellable name',
    example: 'VIP Access',
  })
  sellableName: string;

  @ApiProperty({
    description: 'Scan timestamp',
    example: '2025-11-07T16:30:00Z',
  })
  scannedAt: string;
}

export class ScanTicketSuccessResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Success message',
    example: 'Ticket scanned successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Scanned ticket details',
    type: ScannedTicketDetailsDto,
  })
  ticket: ScannedTicketDetailsDto;
}

export class ScanTicketErrorResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: false,
  })
  success: boolean;

  @ApiProperty({
    description: 'Error message',
    example: 'Ticket already scanned at 2025-11-07T14:20:00Z',
  })
  message: string;
}
