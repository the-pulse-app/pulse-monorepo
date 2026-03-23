import { Injectable } from '@nestjs/common';
import { LedgerEntryType } from '@prisma/client';
import { AppendLedgerEntryUseCase } from '@/ledger/application/use-cases/append-ledger-entry.use-case';

export type RecordOrderRedemptionInput = {
  ledgerId: string;
  companyId?: string | null;
  profileId?: string | null;
  orderId: string;
  amount: number;
  metadata?: Record<string, unknown> | null;
};

@Injectable()
export class RecordOrderRedemptionUseCase {
  constructor(
    private readonly appendLedgerEntryUseCase: AppendLedgerEntryUseCase,
  ) {}

  async execute(input: RecordOrderRedemptionInput) {
    return this.appendLedgerEntryUseCase.execute({
      ledgerId: input.ledgerId,
      companyId: input.companyId ?? null,
      profileId: input.profileId ?? null,
      type: LedgerEntryType.redemption,
      amount: input.amount,
      referenceType: 'order',
      referenceId: input.orderId,
      metadata: input.metadata ?? null,
    });
  }
}
