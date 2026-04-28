import { ApiProperty } from '@nestjs/swagger';
import { PaymentAccountType } from '@prisma/client';

export class MercadoPagoPaymentAttemptAdminResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ type: String, nullable: true })
  status: string | null;

  @ApiProperty({ type: String, nullable: true })
  statusDetail: string | null;

  @ApiProperty({ type: String, nullable: true })
  paymentMethodId: string | null;

  @ApiProperty({ type: String, nullable: true })
  paymentTypeId: string | null;

  @ApiProperty({ type: String, nullable: true })
  operationType: string | null;

  @ApiProperty({ type: Number, nullable: true })
  transactionAmount: number | null;

  @ApiProperty({ type: Number, nullable: true })
  totalPaidAmount: number | null;

  @ApiProperty({ type: Number, nullable: true })
  netReceivedAmount: number | null;

  @ApiProperty({ type: String, nullable: true })
  payerEmail: string | null;

  @ApiProperty({ type: Boolean, nullable: true })
  liveMode: boolean | null;

  @ApiProperty({ type: Boolean, nullable: true })
  captured: boolean | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  dateCreated: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  dateApproved: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  dateLastUpdated: string | null;
}

export class MercadoPagoPaymentsAdminResponseDto {
  @ApiProperty()
  externalReference: string;

  @ApiProperty({ enum: PaymentAccountType })
  paymentAccountType: PaymentAccountType;

  @ApiProperty({ type: String, nullable: true })
  paymentAccountId: string | null;

  @ApiProperty()
  hasPayments: boolean;

  @ApiProperty()
  paymentsCount: number;

  @ApiProperty()
  approvedPaymentsCount: number;

  @ApiProperty({ type: String, nullable: true })
  latestStatus: string | null;

  @ApiProperty({ type: String, nullable: true })
  latestStatusDetail: string | null;

  @ApiProperty({
    type: () => [MercadoPagoPaymentAttemptAdminResponseDto],
  })
  payments: MercadoPagoPaymentAttemptAdminResponseDto[];

  @ApiProperty()
  rawJson: string;
}
