import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { UpdateCompanyInput } from '@/company/application/types/company.types';

@Injectable()
export class UpdateCompanyUseCase {
  constructor(
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly companyDomainService: CompanyDomainService,
  ) {}

  async execute(companyId: string, input: UpdateCompanyInput) {
    const company = await this.companyRepository.findById(companyId);
    this.companyDomainService.validateCompanyUpdate(company);

    const updateData = this.buildUpdateData(input);

    return this.companyRepository.update(companyId, updateData);
  }

  private buildUpdateData(
    input: UpdateCompanyInput,
  ): Prisma.CompanyUpdateInput {
    const updateData: Prisma.CompanyUpdateInput = {};

    if (input.name !== undefined) {
      updateData.name = input.name.trim();
    }

    if (input.legalName !== undefined) {
      updateData.legalName = input.legalName?.trim() || null;
    }

    if (input.taxId !== undefined) {
      updateData.taxId = input.taxId?.trim() || null;
    }

    if (input.industry !== undefined) {
      updateData.industry = input.industry?.trim() || null;
    }

    if (input.employeeCount !== undefined) {
      updateData.employeeCount = input.employeeCount;
    }

    if (input.creditExpirationDaysDefault !== undefined) {
      updateData.creditExpirationDaysDefault =
        input.creditExpirationDaysDefault;
    }

    if (input.lowBalanceThresholdPercent !== undefined) {
      updateData.lowBalanceThresholdPercent = input.lowBalanceThresholdPercent;
    }

    if (input.status !== undefined) {
      updateData.status = input.status;
    }

    return updateData;
  }
}
