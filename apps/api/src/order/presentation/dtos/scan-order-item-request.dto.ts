import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ScanOrderItemRequestDto {
  @ApiProperty({
    description: 'Order UUID from QR code',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  orderId: string;

  @ApiProperty({
    description: 'Order item UUID from QR code',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsUUID()
  orderItemId: string;

  @ApiProperty({
    description: 'Sellable UUID from QR code',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  @IsUUID()
  sellableId: string;

  @ApiProperty({
    description: 'User UUID from QR code',
    example: '123e4567-e89b-12d3-a456-426614174003',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'Activity UUID from QR code',
    example: '123e4567-e89b-12d3-a456-426614174004',
  })
  @IsUUID()
  activityId: string;
}
