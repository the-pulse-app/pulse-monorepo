import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { LedgerRepositoryInterface } from '@/ledger/domain/interfaces/ledger.repository-interface';
import { LedgerDomainService } from '@/ledger/domain/services/ledger.domain-service';

@Injectable()
export class GetCompanyBalanceUseCase {
  constructor(
    @Inject(CompanyRepositoryInterface)
    private readonly companyRepository: CompanyRepositoryInterface,
    @Inject(LedgerRepositoryInterface)
    private readonly ledgerRepository: LedgerRepositoryInterface,
    private readonly ledgerDomainService: LedgerDomainService,
  ) {}

  async execute(companyId: string) {
    const company = await this.companyRepository.findById(companyId);

    if (!company) {
      throw new NotFoundException('No encontramos la empresa');
    }

    const [balanceEntries, historyEntries] = await Promise.all([
      this.ledgerRepository.findByLedgerId(company.ledgerId),
      this.ledgerRepository.findByCompanyId(companyId),
    ]);

    return {
      companyId,
      balance: this.ledgerDomainService.calculateCompanyBalance(balanceEntries),
      entries: historyEntries,
    };
  }
}
