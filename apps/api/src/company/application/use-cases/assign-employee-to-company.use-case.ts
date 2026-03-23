import { Injectable } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { CreateCustomerLedgerUseCase } from '@/ledger/application/use-cases/create-customer-ledger.use-case';
import {
  AssignEmployeeToCompanyInput,
  AssignEmployeeToCompanyResponse,
} from '@/company/application/types/company.types';

@Injectable()
export class AssignEmployeeToCompanyUseCase {
  constructor(
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly companyDomainService: CompanyDomainService,
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly createCustomerLedgerUseCase: CreateCustomerLedgerUseCase,
  ) {}

  async execute(
    input: AssignEmployeeToCompanyInput,
  ): Promise<AssignEmployeeToCompanyResponse> {
    const [company, profile, employeeProfiles] = await Promise.all([
      this.companyRepository.findById(input.companyId),
      this.profileRepository.findById(input.profileId),
      this.companyRepository.findEmployeeProfiles(input.companyId),
    ]);

    const existingEmployeeProfile =
      employeeProfiles.find((item) => item.id === input.profileId) ?? null;

    this.companyDomainService.validateEmployeeAssignment({
      company,
      profile,
      existingEmployeeProfile,
    });

    const { ledgerId } = await this.createCustomerLedgerUseCase.execute(
      profile!.id,
    );

    const assignedProfile = await this.companyRepository.assignEmployeeProfile({
      companyId: input.companyId,
      profileId: input.profileId,
    });

    return {
      message: 'Employee assigned successfully',
      profile: assignedProfile,
      ledgerId,
    };
  }
}
