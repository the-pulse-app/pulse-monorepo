import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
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

    const ledgerId = profile!.ledgerId ?? uuidv4();

    if (!profile!.ledgerId) {
      await this.profileRepository.update(profile!.id, { ledgerId });
    }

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
