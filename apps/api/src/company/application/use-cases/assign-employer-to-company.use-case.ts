import { Injectable } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import {
  AssignEmployerToCompanyInput,
  AssignEmployerToCompanyResponse,
} from '@/company/application/types/company.types';
import { CreateCustomerLedgerUseCase } from '@/ledger/application/use-cases/create-customer-ledger.use-case';

@Injectable()
export class AssignEmployerToCompanyUseCase {
  constructor(
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly companyDomainService: CompanyDomainService,
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly createCustomerLedgerUseCase: CreateCustomerLedgerUseCase,
  ) {}

  async execute(
    input: AssignEmployerToCompanyInput,
  ): Promise<AssignEmployerToCompanyResponse> {
    const [company, profile, employerProfiles] = await Promise.all([
      this.companyRepository.findById(input.companyId),
      this.profileRepository.findById(input.profileId),
      this.companyRepository.findEmployerProfiles(input.companyId),
    ]);

    const existingEmployerProfile =
      employerProfiles.find((item) => item.id === input.profileId) ?? null;

    this.companyDomainService.validateEmployerAssignment({
      company,
      profile,
      existingEmployerProfile,
    });

    await this.createCustomerLedgerUseCase.execute(profile!.id);

    const assignedProfile = await this.companyRepository.assignEmployerProfile({
      companyId: input.companyId,
      profileId: input.profileId,
    });

    return {
      message: 'Employer assigned successfully',
      profile: assignedProfile,
    };
  }
}
