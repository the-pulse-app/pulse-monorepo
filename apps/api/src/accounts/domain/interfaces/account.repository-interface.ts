import { Prisma } from '@prisma/client';

export type AccountWithRelations = Prisma.AccountGetPayload<{
  include: {
    user: true;
  };
}>;

export abstract class AccountRepositoryInterface {
  abstract create(
    data: Prisma.AccountCreateInput,
  ): Promise<AccountWithRelations>;
  abstract findByUserId(userId: string): Promise<AccountWithRelations | null>;
  abstract findByExternalUserId(
    externalUserId: string,
  ): Promise<AccountWithRelations | null>;
  abstract updateById(
    accountId: string,
    data: Prisma.AccountUpdateInput,
  ): Promise<AccountWithRelations>;
  abstract deactivateAccount(userId: string): Promise<void>;
  abstract findExpiredTokens(): Promise<AccountWithRelations[]>;
}
