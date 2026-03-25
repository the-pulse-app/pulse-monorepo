import { ApiProperty } from '@nestjs/swagger';
import type {
  Order,
  OrderStatus,
  PaymentAccountType,
  PaymentMethod,
} from '@prisma/client';

export class CreateOrderResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Order created successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Created order data',
    type: Object,
  })
  order: Order;
}

export class UpdateOrderResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Order updated successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Updated order data',
    type: Object,
  })
  order: Order;
}

export class OrderItemScheduleSlotResponseDto {
  @ApiProperty({
    description: 'Schedule slot ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Slot start date and time',
    example: '2025-10-12T15:00:00.000Z',
  })
  startDate: Date;

  @ApiProperty({
    description: 'Slot end date and time',
    example: '2025-10-12T17:00:00.000Z',
  })
  endDate: Date;
}

export class OrderItemResponseDto {
  @ApiProperty({
    description: 'Order item ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Sellable ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  sellableId: string;

  @ApiProperty({
    description: 'Quantity',
    example: 2,
  })
  quantity: number;

  @ApiProperty({
    description: 'Unit price',
    example: 50.25,
  })
  unitPrice: number;

  @ApiProperty({
    description: 'Total price for this item',
    example: 100.5,
  })
  totalPrice: number;

  @ApiProperty({
    description: 'Sellable name',
    example: 'General Access Item',
  })
  sellableName: string;

  @ApiProperty({
    description: 'Sellable type',
    example: 'access',
    required: false,
  })
  sellableType?: string | null;

  @ApiProperty({
    description: 'Whether the sellable is transferable',
    required: false,
    nullable: true,
    example: true,
  })
  transferable?: boolean | null;

  @ApiProperty({
    description: 'Order item scan timestamp',
    required: false,
    nullable: true,
    example: '2026-01-30T12:34:56.000Z',
  })
  scannedAt?: Date | null;

  @ApiProperty({
    description: 'Current owner profile ID',
    required: false,
    nullable: true,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  ownerUserId?: string | null;

  @ApiProperty({
    description: 'Name of the user who transferred this order item',
    required: false,
    nullable: true,
    example: 'Lorenzo Thomas Guido',
  })
  receivedFromName?: string | null;

  @ApiProperty({
    description: 'Schedule slot information, if applicable',
    required: false,
    type: () => OrderItemScheduleSlotResponseDto,
  })
  scheduleSlot?: OrderItemScheduleSlotResponseDto;
}

export class OrderActivitySummaryDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Activity title',
    example: 'Clase de Surf al Amanecer',
  })
  title: string;

  @ApiProperty({
    description: 'Activity banner URL',
    required: false,
    nullable: true,
  })
  banner?: string | null;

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
    description: 'Whether bank transfer is enabled for the organizer',
    example: false,
  })
  bankTransferEnabled: boolean;

  @ApiProperty({
    description: 'Organizer bank transfer instructions in markdown',
    required: false,
    nullable: true,
  })
  bankTransferInstructionsMarkdown?: string | null;
}

export class OrderResponseDto {
  @ApiProperty({
    description: 'Order ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId: string;

  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description:
      'Organizer net amount after deducting the internal service fee',
    example: 100.5,
  })
  subtotal: number;

  @ApiProperty({
    description: 'Internal service fee deducted from the customer-facing total',
    example: 100.5,
  })
  service: number;

  @ApiProperty({
    description: 'Customer-facing fixed total selected in checkout',
    example: 105.5,
  })
  total: number;

  @ApiProperty({
    description: 'Order date',
    example: '2024-01-01T00:00:00Z',
  })
  date: Date;

  @ApiProperty({
    description: 'Order status',
    example: 'pending',
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Number of Pulse credits applied to the order',
    example: 2,
  })
  creditsUsed: number;

  @ApiProperty({
    description:
      'Remaining organizer net amount charged externally after credits',
    example: 50,
  })
  externalSubtotal: number;

  @ApiProperty({
    description:
      'Internal service fee deducted from the remaining external total',
    example: 2.5,
  })
  externalService: number;

  @ApiProperty({
    description: 'Final amount paid through the external processor',
    example: 52.5,
  })
  externalTotal: number;

  @ApiProperty({
    description: 'Payment account type used for checkout',
    example: 'linked',
  })
  paymentAccountType: PaymentAccountType;

  @ApiProperty({
    description: 'Payment method selected for this order',
    enum: ['mercadopago', 'bank_transfer'],
    example: 'mercadopago',
  })
  paymentMethod: PaymentMethod;

  @ApiProperty({
    description: 'Linked account ID when using organizer account',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
    nullable: true,
  })
  paymentAccountId?: string | null;

  @ApiProperty({
    description: 'Ambassador ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  ambassadorId?: string;

  @ApiProperty({
    description: 'Checkout URL returned by the payment processor',
    example: 'https://checkout.mercadopago.com/123',
    required: false,
    nullable: true,
  })
  paymentUrl?: string | null;

  @ApiProperty({
    description: 'Whether a bank transfer receipt has been uploaded',
    example: false,
  })
  hasBankTransferReceipt: boolean;

  @ApiProperty({
    description: 'When the bank transfer receipt was uploaded',
    required: false,
    nullable: true,
  })
  bankTransferReceiptUploadedAt?: Date | null;

  @ApiProperty({
    description: 'When the bank transfer order was approved',
    required: false,
    nullable: true,
  })
  bankTransferApprovedAt?: Date | null;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-01-01T00:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Update date',
    example: '2024-01-01T00:00:00Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Order items',
    type: [OrderItemResponseDto],
    required: false,
  })
  items?: OrderItemResponseDto[];

  @ApiProperty({
    description: 'Activity summary',
    required: false,
    type: () => OrderActivitySummaryDto,
  })
  activity?: OrderActivitySummaryDto;
}

export class OrderListResponseDto {
  @ApiProperty({
    description: 'List of orders',
    type: [OrderResponseDto],
  })
  orders: OrderResponseDto[];

  @ApiProperty({
    description: 'Total count of orders',
    example: 150,
  })
  total: number;
}
