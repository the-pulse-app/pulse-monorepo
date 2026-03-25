import { Injectable } from '@nestjs/common';
import { LedgerEntry, LedgerEntryType, Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { LedgerRepositoryInterface } from '@/ledger/domain/interfaces/ledger.repository-interface';

@Injectable()
export class LedgerPrismaRepository implements LedgerRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async appendEntry(
    data: Prisma.LedgerEntryUncheckedCreateInput,
  ): Promise<LedgerEntry> {
    return this.prisma.ledgerEntry.create({ data });
  }

  async appendEntries(
    data: Prisma.LedgerEntryUncheckedCreateInput[],
  ): Promise<LedgerEntry[]> {
    return this.prisma.$transaction(
      data.map((entry) => this.prisma.ledgerEntry.create({ data: entry })),
    );
  }

  async findByLedgerId(ledgerId: string): Promise<LedgerEntry[]> {
    return this.prisma.ledgerEntry.findMany({
      where: { ledgerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findCompanyEntriesByLedgerId(params: {
    companyId: string;
    ledgerId: string;
  }): Promise<LedgerEntry[]> {
    return this.prisma.ledgerEntry.findMany({
      where: {
        companyId: params.companyId,
        ledgerId: params.ledgerId,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByCompanyId(companyId: string): Promise<LedgerEntry[]> {
    return this.prisma.ledgerEntry.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByReference(params: {
    referenceType: string;
    referenceId: string;
    type?: LedgerEntryType;
  }): Promise<LedgerEntry[]> {
    return this.prisma.ledgerEntry.findMany({
      where: {
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        ...(params.type ? { type: params.type } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
