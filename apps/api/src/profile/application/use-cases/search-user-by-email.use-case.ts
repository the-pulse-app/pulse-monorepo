import { Injectable, BadRequestException } from '@nestjs/common';
import { Prisma, UserProfileType } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';
import { UserSearchQueryDto } from '@/profile/presentation/dtos/user-search-query.dto';

function escapeRegex(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

type SearchUserByEmailOptions = UserSearchQueryDto & {
  types?: UserProfileType[];
};

@Injectable()
export class SearchUserByEmailUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(opts: SearchUserByEmailOptions): Promise<UserSearchResponseDto[]> {
    const q = opts.email.trim().toLowerCase();
    if (q.length < 3) throw new BadRequestException('email must be at least 3 characters');

    const limit = Math.min(Math.max(opts.limit ?? 20, 1), 100);
    const page = Math.max(opts.page ?? 1, 1);
    const offset = (page - 1) * limit;

    const pattern = `.*${escapeRegex(q)}.*`;


    const explicitTypeFilters = [opts.userType, opts.role].filter(
      (t): t is UserProfileType => Boolean(t),
    );
    const effectiveTypes =
      explicitTypeFilters.length > 0
        ? explicitTypeFilters
        : opts.onlyAmbassadors
          ? [UserProfileType.ambassador]
          : opts.types;

    const typeFilter =
      effectiveTypes?.length
        ? Prisma.sql`AND up."type" IN (${Prisma.join(
            effectiveTypes.map((t) => Prisma.sql`CAST(${t} AS "UserProfileType")`),
          )})`
        : Prisma.empty;

    const rows = await this.prisma.$queryRaw<
    Array<{ profileId: string; userId: string; email: string; name: string | null; avatar: string | null }>
  >(Prisma.sql`
    SELECT up.id AS "profileId", au.id AS "userId", au.email, up.name, up.avatar
    FROM public.auth_users_view au
    JOIN public.user_profiles up ON up.user_id = au.id
    WHERE au.email ~* ${pattern}
    ${typeFilter}
    ORDER BY au.email ASC
    LIMIT ${limit}
    OFFSET ${offset}
  `);

    return rows.map(r => ({
      profileId: r.profileId,
      userId: r.userId,
      email: r.email,
      name: r.name ?? null,
      avatar: r.avatar ?? null,
    }));
  }
}
