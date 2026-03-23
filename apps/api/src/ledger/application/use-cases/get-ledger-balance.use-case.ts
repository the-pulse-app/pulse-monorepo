import { Injectable } from '@nestjs/common';
import { LedgerRepositoryInterface } from '@/ledger/domain/interfaces/ledger.repository-interface';
import { LedgerDomainService } from '@/ledger/domain/services/ledger.domain-service';

@Injectable()
export class GetLedgerBalanceUseCase {
  constructor(
    private readonly ledgerRepository: LedgerRepositoryInterface,
    private readonly ledgerDomainService: LedgerDomainService,
  ) {}

  async execute(ledgerId: string) {
    const entries = await this.ledgerRepository.findByLedgerId(ledgerId);

    return {
      ledgerId,
      balance: this.ledgerDomainService.calculateEmployeeBalance(entries),
      entries,
    };
  }
}
