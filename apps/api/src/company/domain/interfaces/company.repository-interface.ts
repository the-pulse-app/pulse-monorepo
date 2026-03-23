import { Company, Prisma, UserProfile } from '@prisma/client';

export abstract class CompanyRepositoryInterface {
  abstract save(data: Prisma.CompanyCreateInput): Promise<Company>;
  abstract findById(id: string): Promise<Company | null>;
  abstract findByName(name: string): Promise<Company | null>;
  abstract findAll(): Promise<Company[]>;
  abstract update(
    id: string,
    data: Prisma.CompanyUpdateInput,
  ): Promise<Company>;
  abstract delete(id: string): Promise<void>;
  abstract assignEmployerProfile(params: {
    companyId: string;
    profileId: string;
  }): Promise<UserProfile>;
  abstract assignEmployeeProfile(params: {
    companyId: string;
    profileId: string;
  }): Promise<UserProfile>;
  abstract findEmployerProfiles(companyId: string): Promise<UserProfile[]>;
  abstract findEmployeeProfiles(companyId: string): Promise<UserProfile[]>;
  abstract findAssignedProfiles(companyId: string): Promise<UserProfile[]>;
  abstract unassignEmployerProfile(profileId: string): Promise<UserProfile>;
  abstract unassignEmployeeProfile(profileId: string): Promise<UserProfile>;
}
