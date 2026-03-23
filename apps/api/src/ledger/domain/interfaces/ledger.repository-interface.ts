import { LedgerEntry, LedgerEntryType, Prisma } from '@prisma/client';

export abstract class LedgerRepositoryInterface {
  abstract appendEntry(
    data: Prisma.LedgerEntryUncheckedCreateInput,
  ): Promise<LedgerEntry>;
  abstract appendEntries(
    data: Prisma.LedgerEntryUncheckedCreateInput[],
  ): Promise<LedgerEntry[]>;
  abstract findByLedgerId(ledgerId: string): Promise<LedgerEntry[]>;
  abstract findCompanyEntriesByLedgerId(params: {
    companyId: string;
    ledgerId: string;
  }): Promise<LedgerEntry[]>;
  abstract findByCompanyId(companyId: string): Promise<LedgerEntry[]>;
  abstract findByReference(params: {
    referenceType: string;
    referenceId: string;
    type?: LedgerEntryType;
  }): Promise<LedgerEntry[]>;
}
