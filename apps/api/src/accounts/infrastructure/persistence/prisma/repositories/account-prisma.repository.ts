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

  async deactivateAccount(userId: string): Promise<void> {
    await this.prisma.account.updateMany({
      where: { userId: userId },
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
