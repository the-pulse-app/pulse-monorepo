import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import {
  CreateCompanyInput,
  CreateCompanyResponse,
} from '@/company/application/types/company.types';

@Injectable()
export class CreateCompanyUseCase {
  constructor(
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly companyDomainService: CompanyDomainService,
  ) {}

  async execute(input: CreateCompanyInput): Promise<CreateCompanyResponse> {
    const normalizedName = input.name.trim();
    const existingCompany =
      await this.companyRepository.findByName(normalizedName);

    this.companyDomainService.validateCompanyCreation(
      existingCompany,
      normalizedName,
    );

    const company = await this.companyRepository.save({
      ledgerId: uuidv4(),
      name: normalizedName,
      legalName: input.legalName?.trim() || null,
      taxId: input.taxId?.trim() || null,
      industry: input.industry?.trim() || null,
      employeeCount: input.employeeCount ?? null,
      creditExpirationDaysDefault: input.creditExpirationDaysDefault ?? 60,
      lowBalanceThresholdPercent: input.lowBalanceThresholdPercent ?? 20,
    });

    return {
      message: 'Company created successfully',
      company,
    };
  }
}
