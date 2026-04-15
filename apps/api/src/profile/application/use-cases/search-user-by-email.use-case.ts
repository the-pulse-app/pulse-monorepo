import { Injectable, BadRequestException } from '@nestjs/common';
import { UserProfileType } from '@prisma/client';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';
import { UserSearchQueryDto } from '@/profile/presentation/dtos/user-search-query.dto';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

type SearchUserByEmailOptions = UserSearchQueryDto & {
  allowEmptyQuery?: boolean;
  types?: UserProfileType[];
};

@Injectable()
export class SearchUserByEmailUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(
    opts: SearchUserByEmailOptions,
  ): Promise<UserSearchResponseDto[]> {
    const rawQuery =
      typeof opts.query === 'string' && opts.query.trim().length > 0
        ? opts.query
        : opts.email;
    const q = rawQuery?.trim().toLowerCase() ?? '';

    if (!opts.allowEmptyQuery && q.length < 2) {
      throw new BadRequestException(
        'La búsqueda tiene que tener al menos 2 caracteres',
      );
    }

    const limit = Math.min(Math.max(opts.limit ?? 20, 1), 100);
    const page = Math.max(opts.page ?? 1, 1);
    const offset = (page - 1) * limit;

    const rows = await this.profileRepository.searchUsers({
      query: q,
      limit,
      offset,
      types: opts.types ?? (opts.type ? [opts.type] : undefined),
      excludeCompanyId: opts.excludeCompanyId,
    });

    return rows.map((r) => ({
      profileId: r.profileId,
      userId: r.userId,
      email: r.email,
      name: r.name ?? null,
      avatar: r.avatar ?? null,
      type: r.type,
      status: 'active' as const,
      companyId: r.companyId ?? null,
      unassignedAt: r.unassignedAt ?? null,
      isInvitePending: false,
      claimedAt: null,
    }));
  }
}
