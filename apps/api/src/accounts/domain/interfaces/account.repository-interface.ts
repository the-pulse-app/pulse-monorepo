import { Prisma } from '@prisma/client';

export type AccountWithRelations = Prisma.AccountGetPayload<{
  include: {
    user: true;
    organization: true;
  };
}>;

export abstract class AccountRepositoryInterface {
  abstract create(
    data: Prisma.AccountCreateInput,
  ): Promise<AccountWithRelations>;
  abstract findById(accountId: string): Promise<AccountWithRelations | null>;
  abstract findByUserId(userId: string): Promise<AccountWithRelations | null>;
  abstract findAnyByExternalUserId(
    externalUserId: string,
  ): Promise<AccountWithRelations | null>;
  abstract findAnyByUserOrganizationAndExternalUserId(
    userId: string,
    organizationId: string | null,
    externalUserId: string,
  ): Promise<AccountWithRelations | null>;
  abstract findByExternalUserId(
    externalUserId: string,
  ): Promise<AccountWithRelations | null>;
  abstract findByOrganizationId(
    organizationId: string,
  ): Promise<AccountWithRelations | null>;
  abstract updateById(
    accountId: string,
    data: Prisma.AccountUpdateInput,
  ): Promise<AccountWithRelations>;
  abstract deactivateActiveByOrganizationId(
    organizationId: string,
    accountType: string,
    excludeAccountId?: string,
  ): Promise<void>;
  abstract deactivateAccount(userId: string): Promise<void>;
  abstract findExpiredTokens(): Promise<AccountWithRelations[]>;
}
