import { UserProfile, Prisma } from '@prisma/client';

export abstract class ProfileRepositoryInterface {
  abstract create(data: Prisma.UserProfileCreateInput): Promise<UserProfile>;
  abstract findById(id: string): Promise<UserProfile | null>;
  abstract findByUserId(userId: string): Promise<UserProfile | null>;
  abstract findAllByUserId(userId: string): Promise<UserProfile[]>;
  abstract find(
    where: Prisma.UserProfileWhereInput,
  ): Promise<UserProfile | null>;
}
