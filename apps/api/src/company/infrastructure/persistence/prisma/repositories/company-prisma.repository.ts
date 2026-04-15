import { Injectable } from '@nestjs/common';
import { Company, Prisma, UserProfile, UserProfileType } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';

@Injectable()
export class CompanyPrismaRepository implements CompanyRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async save(data: Prisma.CompanyCreateInput): Promise<Company> {
    return this.prisma.company.create({ data });
  }

  async findById(id: string): Promise<Company | null> {
    return this.prisma.company.findUnique({ where: { id } });
  }

  async findByName(name: string): Promise<Company | null> {
    return this.prisma.company.findFirst({ where: { name } });
  }

  async findAll(): Promise<Company[]> {
    return this.prisma.company.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, data: Prisma.CompanyUpdateInput): Promise<Company> {
    return this.prisma.company.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.company.delete({
      where: { id },
    });
  }

  async assignEmployerProfile(params: {
    companyId: string;
    profileId: string;
  }): Promise<UserProfile> {
    return this.prisma.userProfile.update({
      where: { id: params.profileId },
      data: {
        companyId: params.companyId,
        type: UserProfileType.employer,
        unassignedAt: null,
      },
      include: {
        user: true,
      },
    });
  }

  async assignEmployeeProfile(params: {
    companyId: string;
    profileId: string;
  }): Promise<UserProfile> {
    return this.prisma.userProfile.update({
      where: { id: params.profileId },
      data: {
        companyId: params.companyId,
        unassignedAt: null,
      },
      include: {
        user: true,
      },
    });
  }

  async findEmployerProfiles(companyId: string): Promise<UserProfile[]> {
    return this.prisma.userProfile.findMany({
      where: {
        companyId,
        type: 'employer',
        unassignedAt: null,
        status: {
          in: ['active', 'pending'],
        },
      },
      orderBy: { createdAt: 'asc' },
      include: {
        user: true,
      },
    });
  }

  async findEmployeeProfiles(companyId: string): Promise<UserProfile[]> {
    return this.prisma.userProfile.findMany({
      where: {
        companyId,
        type: 'customer',
        unassignedAt: null,
        status: {
          in: ['active', 'pending'],
        },
      },
      orderBy: { createdAt: 'asc' },
      include: {
        user: true,
      },
    });
  }

  async findAssignedProfiles(companyId: string): Promise<UserProfile[]> {
    return this.prisma.userProfile.findMany({
      where: {
        companyId,
        unassignedAt: null,
        type: {
          in: ['customer', 'employer'],
        },
        user: {
          is: {},
        },
      },
      orderBy: [{ type: 'asc' }, { createdAt: 'asc' }],
      include: {
        user: true,
      },
    });
  }

  async unassignEmployeeProfile(profileId: string): Promise<UserProfile> {
    return this.prisma.userProfile.update({
      where: { id: profileId },
      data: { unassignedAt: new Date() },
      include: {
        user: true,
      },
    });
  }

  async unassignEmployerProfile(profileId: string): Promise<UserProfile> {
    return this.prisma.userProfile.update({
      where: { id: profileId },
      data: { unassignedAt: new Date(), type: UserProfileType.customer },
      include: {
        user: true,
      },
    });
  }
}
