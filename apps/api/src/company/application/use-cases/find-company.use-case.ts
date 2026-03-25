import { Injectable, NotFoundException } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';

@Injectable()
export class FindCompanyUseCase {
  constructor(private readonly companyRepository: CompanyRepositoryInterface) {}

  async execute(companyId: string) {
    const company = await this.companyRepository.findById(companyId);

    if (!company) {
      throw new NotFoundException('No encontramos la empresa');
    }

    return company;
  }
}
