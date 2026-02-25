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

  async searchByEmail(opts: {
    email: string;
    limit: number;
    offset: number;
    types?: UserProfile['type'][];
  }): Promise<
    Array<{
      profileId: string;
      userId: string;
      email: string;
      name: string | null;
      avatar: string | null;
    }>
  > {
    const pattern = `.*${this.escapeRegex(opts.email)}.*`;
    const typeFilter = opts.types?.length
      ? Prisma.sql`AND up."type" IN (${Prisma.join(
          opts.types.map((t) => Prisma.sql`CAST(${t} AS "UserProfileType")`),
        )})`
      : Prisma.empty;

    const rows = await this.prisma.$queryRaw<
      Array<{
        profileId: string;
        userId: string;
        email: string;
        name: string | null;
        avatar: string | null;
      }>
    >(Prisma.sql`
      SELECT up.id AS "profileId", au.id AS "userId", au.email, up.name, up.avatar
      FROM public.auth_users_view au
      JOIN public.user_profiles up ON up.user_id = au.id
      WHERE au.email ~* ${pattern}
      ${typeFilter}
      ORDER BY au.email ASC
      LIMIT ${opts.limit}
      OFFSET ${opts.offset}
    `);

    return rows;
  }

  private escapeRegex(input: string) {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async delete(id: string): Promise<void> {
    await this.prisma.userProfile.delete({
      where: { id },
    });
  }
}
