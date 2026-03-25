import { Injectable, NotFoundException } from '@nestjs/common';
import { LedgerEntryType, Prisma } from '@prisma/client';
import { LedgerRepositoryInterface } from '@/ledger/domain/interfaces/ledger.repository-interface';
import { LedgerDomainService } from '@/ledger/domain/services/ledger.domain-service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

export type AppendLedgerEntryInput = {
  ledgerId: string;
  companyId?: string | null;
  profileId?: string | null;
  type: LedgerEntryType;
  amount: number;
  referenceType?: string | null;
  referenceId?: string | null;
  metadata?: Record<string, unknown> | null;
};

@Injectable()
export class AppendLedgerEntryUseCase {
  constructor(
    private readonly ledgerRepository: LedgerRepositoryInterface,
    private readonly ledgerDomainService: LedgerDomainService,
    private readonly profileRepository: ProfileRepositoryInterface,
  ) {}

  async execute(input: AppendLedgerEntryInput) {
    this.ledgerDomainService.validateEntry(input);

    const ledgerOwnerProfile = await this.profileRepository.find({
      ledgerId: input.ledgerId,
    });

    if (!ledgerOwnerProfile) {
      throw new NotFoundException('No encontramos la cuenta corriente');
    }

    this.ledgerDomainService.validateLedgerWriteAccess(ledgerOwnerProfile);

    return this.ledgerRepository.appendEntry({
      ledgerId: input.ledgerId,
      companyId: input.companyId ?? null,
      profileId: input.profileId ?? null,
      type: input.type,
      amount: input.amount,
      referenceType: input.referenceType ?? null,
      referenceId: input.referenceId ?? null,
      metadata:
        (input.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
    });
  }

  async executeMany(input: AppendLedgerEntryInput[]) {
    input.forEach((entry) => this.ledgerDomainService.validateEntry(entry));

    return this.ledgerRepository.appendEntries(
      input.map((entry) => ({
        ledgerId: entry.ledgerId,
        companyId: entry.companyId ?? null,
        profileId: entry.profileId ?? null,
        type: entry.type,
        amount: entry.amount,
        referenceType: entry.referenceType ?? null,
        referenceId: entry.referenceId ?? null,
        metadata:
          (entry.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
      })),
    );
  }
}
