import { Injectable, NotFoundException } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';

@Injectable()
export class FindCompanyEmployeesUseCase {
  constructor(private readonly companyRepository: CompanyRepositoryInterface) {}

  async execute(companyId: string) {
    const company = await this.companyRepository.findById(companyId);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.companyRepository.findEmployeeProfiles(companyId);
  }
}
