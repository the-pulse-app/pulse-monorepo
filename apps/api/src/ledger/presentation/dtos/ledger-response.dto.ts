import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LedgerEntryType, Prisma } from '@prisma/client';

export class LedgerEntryResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  ledgerId: string;

  @ApiPropertyOptional({ nullable: true })
  companyId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  profileId?: string | null;

  @ApiProperty({ enum: LedgerEntryType })
  type: LedgerEntryType;

  @ApiProperty()
  amount: number;

  @ApiPropertyOptional({ nullable: true })
  referenceType?: string | null;

  @ApiPropertyOptional({ nullable: true })
  referenceId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  metadata?: Prisma.JsonValue | null;

  @ApiProperty()
  createdAt: Date;
}

export class LedgerBalanceResponseDto {
  @ApiPropertyOptional({ nullable: true })
  ledgerId?: string | null;

  @ApiProperty()
  balance: number;

  @ApiProperty({
    type: [LedgerEntryResponseDto],
  })
  entries: LedgerEntryResponseDto[];
}

export class CompanyLedgerResponseDto {
  @ApiProperty()
  companyId: string;

  @ApiProperty()
  balance: number;

  @ApiProperty({
    type: [LedgerEntryResponseDto],
  })
  entries: LedgerEntryResponseDto[];
}
