import { ApiProperty } from '@nestjs/swagger';
import { OrderResponseDto } from '@/order/presentation/dtos/order-response.dto';

export class BankTransferSignedUrlResponseDto {
  @ApiProperty({
    description: 'Short-lived signed URL for the private bank transfer receipt',
  })
  signedUrl: string;
}

export class BankTransferReceiptUploadResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Receipt uploaded successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Updated order data',
    type: () => OrderResponseDto,
  })
  order: OrderResponseDto;
}
