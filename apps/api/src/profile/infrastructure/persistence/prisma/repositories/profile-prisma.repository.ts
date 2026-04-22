import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UserProfile, Prisma } from '@prisma/client';

@Injectable()
export class ProfilePrismaRepository implements ProfileRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.UserProfileCreateInput): Promise<UserProfile> {
    return this.prisma.userProfile.create({
      data,
      include: {
        user: true,
      },
    });
  }

  async update(
    id: string,
    data: Prisma.UserProfileUpdateInput,
  ): Promise<UserProfile> {
    return this.prisma.userProfile.update({
      where: { id },
      data,
      include: {
        user: true,
      },
    });
  }

  async findById(id: string): Promise<UserProfile | null> {
    return this.prisma.userProfile.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });
  }

  async findByUserId(userId: string): Promise<UserProfile | null> {
    return this.prisma.userProfile.findFirst({
      where: { userId },
      include: {
        user: true,
      },
    });
  }

  async findAllByUserId(userId: string): Promise<UserProfile[]> {
    return this.prisma.userProfile.findMany({
      where: { userId },
      include: {
        user: true,
      },
    });
  }

  async find(where: Prisma.UserProfileWhereInput): Promise<UserProfile | null> {
    return this.prisma.userProfile.findFirst({
      where,
      include: {
        user: true,
      },
    });
  }

  async findMany(where: Prisma.UserProfileWhereInput): Promise<UserProfile[]> {
    return this.prisma.userProfile.findMany({
      where,
      include: {
        user: true,
      },
    });
  }

  async findByEmailExact(
    email: string,
    type?: UserProfile['type'],
  ): Promise<UserProfile | null> {
    const normalizedEmail = email.trim().toLowerCase();

    return this.prisma.userProfile.findFirst({
      where: {
        user: {
          email: normalizedEmail,
        },
        ...(type ? { type } : {}),
      },
      include: {
        user: true,
      },
    });
  }

  async claimPendingInvite(params: {
    profileId: string;
    userId: string;
  }): Promise<UserProfile | null> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.userProfile.updateMany({
        where: {
          id: params.profileId,
          userId: null,
          claimedAt: null,
          status: 'pending',
        },
        data: {
          userId: params.userId,
          claimedAt: new Date(),
          status: 'active',
        },
      });

      if (updated.count === 0) {
        return tx.userProfile.findUnique({
          where: { id: params.profileId },
          include: { user: true },
        });
      }

      return tx.userProfile.findUnique({
        where: { id: params.profileId },
        include: { user: true },
      });
    });
  }

  async searchUsers(opts: {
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
  > {
    const pattern = `%${opts.query.replace(/[%_]/g, '\\$&')}%`;
    const typeFilter = opts.types?.length
      ? Prisma.sql`AND up."type" IN (${Prisma.join(
          opts.types.map((t) => Prisma.sql`CAST(${t} AS "UserProfileType")`),
        )})`
      : Prisma.empty;
    const excludeCompanyFilter = opts.excludeCompanyId
      ? Prisma.sql`AND (up.company_id IS NULL OR up.company_id <> CAST(${opts.excludeCompanyId} AS uuid) OR up.unassigned_at IS NOT NULL)`
      : Prisma.empty;

    const rows = await this.prisma.$queryRaw<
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
    >(Prisma.sql`
      SELECT
        up.id AS "profileId",
        au.id AS "userId",
        au.email,
        up.name,
        up.avatar,
        up.type,
        up.company_id AS "companyId",
        up.unassigned_at AS "unassignedAt"
      FROM public.auth_users_view au
      JOIN public.user_profiles up ON up.user_id = au.id
      WHERE (
        au.email ILIKE ${pattern} ESCAPE '\'
        OR up.name ILIKE ${pattern} ESCAPE '\'
        OR CAST(au.id AS text) ILIKE ${pattern} ESCAPE '\'
        OR CAST(up.id AS text) ILIKE ${pattern} ESCAPE '\'
      )
      ${typeFilter}
      ${excludeCompanyFilter}
      ORDER BY up.name ASC NULLS LAST, au.email ASC
      LIMIT ${opts.limit}
      OFFSET ${opts.offset}
    `);

    return rows;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.userProfile.delete({
      where: { id },
    });
  }
}
