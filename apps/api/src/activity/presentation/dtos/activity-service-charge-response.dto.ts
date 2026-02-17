import { ApiProperty } from '@nestjs/swagger';

export class ActivityServiceChargeResponseDto {
  @ApiProperty({
    description: 'Activity UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Whether organizer has an active Mercado Pago account linked',
    example: true,
  })
  hasLinkedMercadoPagoAccount: boolean;

  @ApiProperty({
    description: 'Context applied for service-charge calculations',
    enum: ['platform', 'marketplace'],
    example: 'marketplace',
  })
  appliedContext: 'platform' | 'marketplace';

  @ApiProperty({
    description: 'Applied service charge rate in decimal format',
    example: 0.05,
  })
  appliedRate: number;

  @ApiProperty({
    description: 'Applied service charge in basis points',
    example: 500,
  })
  appliedBps: number;

  @ApiProperty({
    description: 'Platform service charge rate in decimal format',
    example: 0.15,
  })
  platformRate: number;

  @ApiProperty({
    description: 'Marketplace service charge rate in decimal format',
    example: 0.05,
  })
  marketplaceRate: number;

  @ApiProperty({
    description: 'Platform service charge in basis points',
    example: 1500,
  })
  platformBps: number;

  @ApiProperty({
    description: 'Marketplace service charge in basis points',
    example: 500,
  })
  marketplaceBps: number;

  @ApiProperty({
    description: 'Source used to resolve rates',
    enum: ['global_default'],
    example: 'global_default',
  })
  source: 'global_default';
}
