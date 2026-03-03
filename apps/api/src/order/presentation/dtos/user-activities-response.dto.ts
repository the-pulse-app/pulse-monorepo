import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod, OrderStatus } from '@prisma/client';

export class UserActivitySummaryDto {
  @ApiProperty({ description: 'Activity ID' })
  activityId: string;

  @ApiProperty({
    description: 'Activity title',
    required: false,
    nullable: true,
  })
  activityTitle?: string | null;

  @ApiProperty({
    description: 'Activity banner image',
    required: false,
    nullable: true,
  })
  activityBanner?: string | null;

  @ApiProperty({
    description: 'Activity start date',
    required: false,
    nullable: true,
  })
  startDate?: Date | null;

  @ApiProperty({
    description: 'Activity end date',
    required: false,
    nullable: true,
  })
  endDate?: Date | null;

  @ApiProperty({
    description: 'Activity location name',
    required: false,
    nullable: true,
  })
  locationName?: string | null;

  @ApiProperty({
    description: 'Number of orders for this activity',
    example: 2,
  })
  orderCount: number;

  @ApiProperty({
    description: 'Total amount spent on this activity',
    example: 15000,
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Representative order ID for this activity summary',
    required: false,
    nullable: true,
  })
  orderId?: string | null;

  @ApiProperty({
    description: 'Representative order status',
    required: false,
    nullable: true,
    enum: OrderStatus,
  })
  orderStatus?: OrderStatus | null;

  @ApiProperty({
    description: 'Representative payment method',
    required: false,
    nullable: true,
    enum: PaymentMethod,
  })
  paymentMethod?: PaymentMethod | null;

  @ApiProperty({
    description: 'Whether the representative bank transfer order has receipt',
    required: false,
    example: false,
  })
  hasBankTransferReceipt?: boolean;

  @ApiProperty({
    description: 'Bank transfer instructions in markdown',
    required: false,
    nullable: true,
  })
  bankTransferInstructionsMarkdown?: string | null;
}

export class UserActivitiesResponseDto {
  @ApiProperty({
    description: 'List of user activities',
    type: [UserActivitySummaryDto],
  })
  activities: UserActivitySummaryDto[];

  @ApiProperty({
    description: 'Total number of activities',
    example: 5,
  })
  total: number;
}
