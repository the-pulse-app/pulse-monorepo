import { Injectable } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';

@Injectable()
export class DeleteCompanyUseCase {
  constructor(
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly companyDomainService: CompanyDomainService,
  ) {}

  async execute(companyId: string) {
    const company = await this.companyRepository.findById(companyId);
    this.companyDomainService.validateCompanyUpdate(company);
    await this.companyRepository.delete(companyId);

    return { message: 'Company deleted successfully' };
  }
}
