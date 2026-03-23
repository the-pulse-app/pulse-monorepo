import { BadRequestException, Injectable } from '@nestjs/common';
import { LedgerEntry, LedgerEntryType } from '@prisma/client';

@Injectable()
export class LedgerDomainService {
  validateEntry(input: {
    ledgerId: string;
    amount: number;
    type: LedgerEntryType;
  }) {
    if (!input.ledgerId) {
      throw new BadRequestException('ledgerId is required');
    }

    if (!Number.isInteger(input.amount) || input.amount <= 0) {
      throw new BadRequestException('amount must be a positive integer');
    }

    if (!input.type) {
      throw new BadRequestException('type is required');
    }
  }

  calculateEmployeeBalance(entries: LedgerEntry[]) {
    return entries.reduce((balance, entry) => {
      switch (entry.type) {
        case LedgerEntryType.grant:
        case LedgerEntryType.manual_adjustment:
          return balance + entry.amount;
        case LedgerEntryType.redemption:
        case LedgerEntryType.expiration_return:
          return balance - entry.amount;
        case LedgerEntryType.funding:
          return balance;
        default:
          return balance;
      }
    }, 0);
  }

  calculateCompanyBalance(entries: LedgerEntry[]) {
    return entries.reduce((balance, entry) => {
      switch (entry.type) {
        case LedgerEntryType.funding:
        case LedgerEntryType.expiration_return:
        case LedgerEntryType.manual_adjustment:
          return balance + entry.amount;
        case LedgerEntryType.grant:
          return balance - entry.amount;
        case LedgerEntryType.redemption:
          return balance;
        default:
          return balance;
      }
    }, 0);
  }
}
