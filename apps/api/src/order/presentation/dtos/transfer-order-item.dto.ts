import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsUUID } from 'class-validator';

export class TransferOrderItemRequestDto {
  @ApiPropertyOptional({
    description: 'Recipient user profile ID',
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  recipientUserId?: string;

  @ApiPropertyOptional({
    description: 'Recipient user email',
    format: 'email',
  })
  @IsEmail()
  @IsOptional()
  email?: string;
}

export class TransferOrderItemResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ format: 'uuid' })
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
