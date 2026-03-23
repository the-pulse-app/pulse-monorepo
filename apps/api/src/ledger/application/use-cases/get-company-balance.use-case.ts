import { Injectable } from '@nestjs/common';
import { LedgerRepositoryInterface } from '@/ledger/domain/interfaces/ledger.repository-interface';
import { LedgerDomainService } from '@/ledger/domain/services/ledger.domain-service';

@Injectable()
export class GetCompanyBalanceUseCase {
  constructor(
    private readonly ledgerRepository: LedgerRepositoryInterface,
    private readonly ledgerDomainService: LedgerDomainService,
  ) {}

  async execute(companyId: string) {
    const entries = await this.ledgerRepository.findByCompanyId(companyId);

    return {
      companyId,
      balance: this.ledgerDomainService.calculateCompanyBalance(entries),
      entries,
    };
  }
}
