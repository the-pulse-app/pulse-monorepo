import { Injectable } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';

@Injectable()
export class FindAllCompaniesUseCase {
  constructor(private readonly companyRepository: CompanyRepositoryInterface) {}

  async execute() {
    return this.companyRepository.findAll();
  }
}
