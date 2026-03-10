import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReimburseOrderRequestDto {
  @ApiPropertyOptional({
    description: 'Refund only the subtotal and keep the service charge',
    default: false,
  })
  keepServiceCharge?: boolean;
}

export class ReimburseOrderResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Order reimbursed successfully',
  })
  message: string;
}
