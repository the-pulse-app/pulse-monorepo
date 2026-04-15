import { UserProfile, Prisma } from '@prisma/client';

export abstract class ProfileRepositoryInterface {
  abstract create(data: Prisma.UserProfileCreateInput): Promise<UserProfile>;
  abstract update(
    id: string,
    data: Prisma.UserProfileUpdateInput,
  ): Promise<UserProfile>;
  abstract findById(id: string): Promise<UserProfile | null>;
  abstract findByUserId(userId: string): Promise<UserProfile | null>;
  abstract findAllByUserId(userId: string): Promise<UserProfile[]>;
  abstract find(
    where: Prisma.UserProfileWhereInput,
  ): Promise<UserProfile | null>;
  abstract findMany(
    where: Prisma.UserProfileWhereInput,
  ): Promise<UserProfile[]>;
  abstract findByEmailExact(
    email: string,
    type?: UserProfile['type'],
  ): Promise<UserProfile | null>;
  abstract claimPendingInvite(params: {
    profileId: string;
    userId: string;
  }): Promise<UserProfile | null>;
  abstract searchUsers(opts: {
    query: string;
    limit: number;
    offset: number;
    types?: UserProfile['type'][];
    excludeCompanyId?: string;
  }): Promise<
    Array<{
      profileId: string;
      userId: string;
      email: string;
      name: string | null;
      avatar: string | null;
      type: UserProfile['type'];
      companyId: string | null;
      unassignedAt: Date | null;
    }>
  >;
  abstract delete(id: string): Promise<void>;
}
