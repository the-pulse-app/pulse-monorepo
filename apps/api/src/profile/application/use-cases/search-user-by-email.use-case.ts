import { Injectable, BadRequestException } from '@nestjs/common';
import { UserProfileType } from '@prisma/client';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';
import { UserSearchQueryDto } from '@/profile/presentation/dtos/user-search-query.dto';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

type SearchUserByEmailOptions = UserSearchQueryDto & {
  types?: UserProfileType[];
};

@Injectable()
export class SearchUserByEmailUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(
    opts: SearchUserByEmailOptions,
  ): Promise<UserSearchResponseDto[]> {
    const q = opts.email.trim().toLowerCase();
    if (q.length < 3)
      throw new BadRequestException('email must be at least 3 characters');

    const limit = Math.min(Math.max(opts.limit ?? 20, 1), 100);
    const page = Math.max(opts.page ?? 1, 1);
    const offset = (page - 1) * limit;

    const rows = await this.profileRepository.searchByEmail({
      email: q,
      limit,
      offset,
      types: opts.types,
    });

    return rows.map((r) => ({
      profileId: r.profileId,
      userId: r.userId,
      email: r.email,
      name: r.name ?? null,
      avatar: r.avatar ?? null,
    }));
  }
}
