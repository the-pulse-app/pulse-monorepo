import { BadRequestException, Injectable } from '@nestjs/common';
import { Company, UserProfile, UserProfileType } from '@prisma/client';

@Injectable()
export class CompanyDomainService {
  validateCompanyCreation(existingCompany: Company | null, name: string) {
    if (!name.trim()) {
      throw new BadRequestException('Company name is required');
    }

    if (existingCompany) {
      throw new BadRequestException('Company already exists');
    }
  }

  validateCompanyUpdate(company: Company | null) {
    if (!company) {
      throw new BadRequestException('Company not found');
    }
  }

  validateEmployerAssignment(params: {
    company: Company | null;
    profile: UserProfile | null;
    existingEmployerProfile: UserProfile | null;
  }) {
    if (!params.company) {
      throw new BadRequestException('Company not found');
    }

    if (!params.profile) {
      throw new BadRequestException('Profile not found');
    }

    if (params.profile.type !== UserProfileType.customer) {
      throw new BadRequestException('Profile must be an employer');
    }

    if (
      params.profile.companyId &&
      params.profile.companyId !== params.company.id
    ) {
      throw new BadRequestException(
        'Employer is already assigned to another company',
      );
    }

    if (params.existingEmployerProfile) {
      throw new BadRequestException(
        'Employer is already assigned to this company',
      );
    }

    if (
      params.profile.companyId === params.company.id &&
      params.profile.unassignedAt === null
    ) {
      throw new BadRequestException(
        'Employer is already assigned to this company',
      );
    }
  }

  validateEmployeeAssignment(params: {
    company: Company | null;
    profile: UserProfile | null;
    existingEmployeeProfile: UserProfile | null;
  }) {
    if (!params.company) {
      throw new BadRequestException('Company not found');
    }

    if (!params.profile) {
      throw new BadRequestException('Profile not found');
    }

    if (params.profile.type !== UserProfileType.customer) {
      throw new BadRequestException('Profile must be a customer');
    }

    if (
      params.profile.companyId &&
      params.profile.companyId !== params.company.id
    ) {
      throw new BadRequestException(
        'Employee is already assigned to another company',
      );
    }

    if (params.existingEmployeeProfile) {
      throw new BadRequestException(
        'Employee is already assigned to this company',
      );
    }

    if (
      params.profile.companyId === params.company.id &&
      params.profile.unassignedAt === null
    ) {
      throw new BadRequestException(
        'Employee is already assigned to this company',
      );
    }
  }

  validateEmployeeUnassignment(profile: UserProfile | null) {
    if (!profile) {
      throw new BadRequestException('Profile not found');
    }

    if (profile.type !== UserProfileType.customer) {
      throw new BadRequestException('Profile must be a customer');
    }

    if (!profile.companyId) {
      throw new BadRequestException('Employee is not assigned to a company');
    }

    if (profile.unassignedAt) {
      throw new BadRequestException('Employee is already unassigned');
    }
  }

  validateEmployerUnassignment(profile: UserProfile | null) {
    if (!profile) {
      throw new BadRequestException('Profile not found');
    }

    if (profile.type !== UserProfileType.employer) {
      throw new BadRequestException('Profile must be an employer');
    }

    if (!profile.companyId) {
      throw new BadRequestException('Employer is not assigned to a company');
    }

    if (profile.unassignedAt) {
      throw new BadRequestException('Employer is already unassigned');
    }
  }
}
