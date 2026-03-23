import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { LedgerEntryType, Prisma } from '@prisma/client';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { LedgerRepositoryInterface } from '@/ledger/domain/interfaces/ledger.repository-interface';
import { LedgerDomainService } from '@/ledger/domain/services/ledger.domain-service';
import type { RequestUser } from '@/auth/types/request-user.interface';

export type CreateCompanyFundingEntryInput = {
  companyId: string;
  amount: number;
  note: string;
  user: RequestUser;
};

@Injectable()
export class CreateCompanyFundingEntryUseCase {
  constructor(
    @Inject(CompanyRepositoryInterface)
    private readonly companyRepository: CompanyRepositoryInterface,
    @Inject(LedgerRepositoryInterface)
    private readonly ledgerRepository: LedgerRepositoryInterface,
    private readonly ledgerDomainService: LedgerDomainService,
  ) {}

  async execute(input: CreateCompanyFundingEntryInput) {
    const company = await this.companyRepository.findById(input.companyId);
    const adminProfileId = input.user.profiles?.admin?.id ?? null;

    if (!company) {
      throw new NotFoundException('No encontramos la empresa');
    }

    const note = input.note.trim();

    this.ledgerDomainService.validateCompanyFundingInput({
      companyId: company.id,
      companyLedgerId: company.ledgerId,
      amount: input.amount,
      note,
    });

    return this.ledgerRepository.appendEntry({
      ledgerId: company.ledgerId,
      companyId: company.id,
      profileId: adminProfileId,
      type: LedgerEntryType.funding,
      amount: input.amount,
      referenceType: 'manual_company_funding',
      referenceId: null,
      metadata: {
        note,
        createdByUserId: input.user.id,
        createdByProfileId: adminProfileId,
        actorUserId: input.user.actorUserId,
        effectiveUserId: input.user.effectiveUserId,
      } satisfies Prisma.InputJsonValue,
    });
  }
}
