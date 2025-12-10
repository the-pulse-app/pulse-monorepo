import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsObject } from 'class-validator';

export class MercadoPagoWebhookDto {
  @ApiProperty({ description: 'Event action type' })
  @IsString()
  action: string;

  @ApiProperty({ description: 'API version' })
  @IsString()
  api_version: string;

  @ApiProperty({ description: 'Data object containing payment information' })
  @IsObject()
  data: {
    id: string;
  };

  @ApiProperty({ description: 'Date when the event was created' })
  @IsString()
  date_created: string;

  @ApiProperty({ description: 'Event ID' })
  @IsNumber()
  id: number;

  @ApiProperty({ description: 'Whether event is live or test' })
  @IsString()
  live_mode: string;

  @ApiProperty({ description: 'Event type' })
  @IsString()
  type: string;

  @ApiProperty({ description: 'User ID that triggered the event' })
  @IsString()
  user_id: string;
}

export class WebhookResponseDto {
  @ApiProperty({ description: 'Response message' })
  message: string;

  @ApiProperty({ description: 'Processing status' })
  status: string;
}