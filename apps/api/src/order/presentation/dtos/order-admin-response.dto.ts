import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus, PaymentAccountType, PaymentMethod } from '@prisma/client';

export class OrdersAdminUserDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ type: String, nullable: true })
  name: string | null;

  @ApiProperty({ type: String, nullable: true })
  avatar: string | null;

  @ApiProperty({ type: String, nullable: true })
  email: string | null;
}

export class OrdersAdminActivityDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty({ type: String, nullable: true })
  banner: string | null;

  @ApiProperty({ type: String, nullable: true })
  categoryName: string | null;

  @ApiProperty({ type: String, nullable: true })
  locationName: string | null;

  @ApiProperty({ type: String, nullable: true })
  locationAddress: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  startDate: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  endDate: Date | null;
}

export class OrdersAdminRowDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  externalReference: string;

  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @ApiProperty({ enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @ApiProperty()
  date: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  subtotal: number;

  @ApiProperty()
  service: number;

  @ApiProperty()
  total: number;

  @ApiProperty({ enum: PaymentAccountType })
  paymentAccountType: PaymentAccountType;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  reimbursedAt: Date | null;

  @ApiProperty({ nullable: true })
  reimbursedAmount: number | null;

  @ApiProperty({ nullable: true })
  reimbursedServiceAmount: number | null;

  @ApiProperty()
  itemsCount: number;

  @ApiProperty({ type: () => OrdersAdminUserDto })
  user: OrdersAdminUserDto;

  @ApiProperty({ type: () => OrdersAdminActivityDto })
  activity: OrdersAdminActivityDto;
}

export class OrdersAdminPaginationMetaDto {
  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  totalPages: number;
}

export class OrdersAdminSummaryDto {
  @ApiProperty()
  totalOrders: number;

  @ApiProperty()
  approvedCount: number;

  @ApiProperty()
  pendingCount: number;

  @ApiProperty()
  cancelledCount: number;

  @ApiProperty()
  rejectedCount: number;

  @ApiProperty()
  reimbursedCount: number;

  @ApiProperty()
  totalRevenueApprovedCents: number;
}

export class OrdersAdminListResponseDto {
  @ApiProperty({ type: () => [OrdersAdminRowDto] })
  data: OrdersAdminRowDto[];

  @ApiProperty({ type: () => OrdersAdminPaginationMetaDto })
  meta: OrdersAdminPaginationMetaDto;

  @ApiProperty({ type: () => OrdersAdminSummaryDto })
  summary: OrdersAdminSummaryDto;
}

export class OrdersAdminAmbassadorDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ type: String, nullable: true })
  name: string | null;
}

export class OrdersAdminScheduleSlotDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  startDate: Date;

  @ApiProperty()
  endDate: Date;
}

export class OrdersAdminScannerDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ type: String, nullable: true })
  name: string | null;
}

export class OrdersAdminSellableDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: String, nullable: true })
  type: string | null;
}

export class OrdersAdminItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  sellableId: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  unitPrice: number;

  @ApiProperty()
  totalPrice: number;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  scannedAt: Date | null;

  @ApiProperty({ nullable: true, type: () => OrdersAdminScheduleSlotDto })
  scheduleSlot: OrdersAdminScheduleSlotDto | null;

  @ApiProperty({ nullable: true, type: () => OrdersAdminScannerDto })
  scannedBy: OrdersAdminScannerDto | null;

  @ApiProperty({ type: () => OrdersAdminSellableDto })
  sellable: OrdersAdminSellableDto;
}

export class OrdersAdminPaymentDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  platform: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  date: Date;

  @ApiProperty()
  createdAt: Date;
}

export class OrdersAdminDetailResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  externalReference: string;

  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @ApiProperty({ enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @ApiProperty()
  date: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  subtotal: number;

  @ApiProperty()
  service: number;

  @ApiProperty()
  total: number;

  @ApiProperty({ enum: PaymentAccountType })
  paymentAccountType: PaymentAccountType;

  @ApiProperty({ type: String, nullable: true })
  paymentAccountId: string | null;

  @ApiProperty({ type: String, nullable: true })
  mercadoPagoPaymentId: string | null;

  @ApiProperty({ type: String, nullable: true })
  paymentUrl: string | null;

  @ApiProperty()
  hasBankTransferReceipt: boolean;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  bankTransferReceiptUploadedAt: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  bankTransferApprovedAt: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  reimbursedAt: Date | null;

  @ApiProperty({ nullable: true })
  reimbursedAmount: number | null;

  @ApiProperty({ nullable: true })
  reimbursedServiceAmount: number | null;

  @ApiProperty({ type: () => OrdersAdminUserDto })
  user: OrdersAdminUserDto;

  @ApiProperty({ type: () => OrdersAdminActivityDto })
  activity: OrdersAdminActivityDto;

  @ApiProperty({ nullable: true, type: () => OrdersAdminAmbassadorDto })
  ambassador: OrdersAdminAmbassadorDto | null;

  @ApiProperty({ type: () => [OrdersAdminItemDto] })
  items: OrdersAdminItemDto[];

  @ApiProperty({ type: () => [OrdersAdminPaymentDto] })
  payments: OrdersAdminPaymentDto[];
}
