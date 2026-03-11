import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import {
  AccountRepositoryInterface,
  AccountWithRelations,
} from '@/accounts/domain/interfaces/account.repository-interface';

@Injectable()
export class AccountPrismaRepository extends AccountRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findById(accountId: string): Promise<AccountWithRelations | null> {
    return this.prisma.account.findUnique({
      where: { id: accountId },
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async create(data: Prisma.AccountCreateInput): Promise<AccountWithRelations> {
    return this.prisma.account.create({
      data,
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async findByUserId(userId: string): Promise<AccountWithRelations | null> {
    return this.prisma.account.findFirst({
      where: {
        userId: userId,
        accountType: 'mercadopago',
        isActive: true,
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async findAnyByExternalUserId(
    externalUserId: string,
  ): Promise<AccountWithRelations | null> {
    return this.prisma.account.findFirst({
      where: {
        externalUserId: externalUserId,
        accountType: 'mercadopago',
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async findAnyByUserOrganizationAndExternalUserId(
    userId: string,
    organizationId: string | null,
    externalUserId: string,
  ): Promise<AccountWithRelations | null> {
    return this.prisma.account.findFirst({
      where: {
        userId,
        organizationId,
        externalUserId,
        accountType: 'mercadopago',
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async findByExternalUserId(
    externalUserId: string,
  ): Promise<AccountWithRelations | null> {
    return this.prisma.account.findFirst({
      where: {
        externalUserId: externalUserId,
        accountType: 'mercadopago',
        isActive: true,
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async findByOrganizationId(
    organizationId: string,
  ): Promise<AccountWithRelations | null> {
    return this.prisma.account.findFirst({
      where: {
        organizationId,
        accountType: 'mercadopago',
        isActive: true,
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async updateById(
    accountId: string,
    data: Prisma.AccountUpdateInput,
  ): Promise<AccountWithRelations> {
    return this.prisma.account.update({
      where: { id: accountId },
      data: { ...data, updatedAt: new Date() },
      include: {
        user: true,
        organization: true,
      },
    });
  }

  async deactivateActiveByOrganizationId(
    organizationId: string,
    accountType: string,
    excludeAccountId?: string,
  ): Promise<void> {
    await this.prisma.account.updateMany({
      where: {
        organizationId,
        accountType,
        isActive: true,
        ...(excludeAccountId ? { id: { not: excludeAccountId } } : {}),
      },
      data: { isActive: false, updatedAt: new Date() },
    });
  }

  async deactivateAccount(userId: string): Promise<void> {
    await this.prisma.account.updateMany({
      where: { userId: userId, accountType: 'mercadopago' },
      data: { isActive: false, updatedAt: new Date() },
    });
  }

  async findExpiredTokens(): Promise<AccountWithRelations[]> {
    return this.prisma.account.findMany({
      where: {
        isActive: true,
        tokenExpiration: { lt: new Date() },
      },
      include: {
        user: true,
        organization: true,
      },
    });
  }
}
