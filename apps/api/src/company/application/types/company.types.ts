import { Company, UserProfile } from '@prisma/client';

export type CreateCompanyInput = {
  name: string;
  legalName?: string | null;
  taxId?: string | null;
  industry?: string | null;
  employeeCount?: number | null;
  creditExpirationDaysDefault?: number;
  lowBalanceThresholdPercent?: number;
};

export type AssignEmployerToCompanyInput = {
  companyId: string;
  profileId: string;
};

export type AssignEmployeeToCompanyInput = {
  companyId: string;
  profileId: string;
};

export type CreateCompanyResponse = {
  message: string;
  company: Company;
};

export type AssignEmployerToCompanyResponse = {
  message: string;
  profile: UserProfile;
};

export type AssignEmployeeToCompanyResponse = {
  message: string;
  profile: UserProfile;
  ledgerId: string;
};

export type UpdateCompanyInput = {
  name?: string;
  legalName?: string | null;
  taxId?: string | null;
  industry?: string | null;
  employeeCount?: number | null;
  creditExpirationDaysDefault?: number;
  lowBalanceThresholdPercent?: number;
  status?: 'active' | 'inactive' | 'pending' | 'deleted';
};
