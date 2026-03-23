import { Injectable } from '@nestjs/common';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';

@Injectable()
export class UnassignEmployerFromCompanyUseCase {
  constructor(
    private readonly companyDomainService: CompanyDomainService,
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly companyRepository: CompanyRepositoryInterface,
  ) {}

  async execute(profileId: string) {
    const profile = await this.profileRepository.findById(profileId);
    this.companyDomainService.validateEmployerUnassignment(profile);

    const updatedProfile =
      await this.companyRepository.unassignEmployerProfile(profileId);

    return {
      message: 'Employer unassigned successfully',
      profile: updatedProfile,
    };
  }
}
