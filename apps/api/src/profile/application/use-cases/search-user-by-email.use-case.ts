import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { UserSearchQueryDto } from '@/profile/presentation/dtos/user-search-query.dto';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';

// Evita inyección / rotura del regex
function escapeRegex(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class SearchUserByEmailUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: UserSearchQueryDto): Promise<UserSearchResponseDto[]> {
    const q = query.email.trim().toLowerCase();

    if (q.length < 3) {
      throw new BadRequestException('email must be at least 3 characters');
    }

    const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);
    const page = Math.max(query.page ?? 1, 1);
    const offset = (page - 1) * limit;

    // regex "contiene"
    const pattern = `.*${escapeRegex(q)}.*`;

    /**
     * Usamos:
     * - auth_users_view (tabla real)
     * - LEFT JOIN con user_profiles
     * - regex case-insensitive (~*)
     */
    const rows = await this.prisma.$queryRaw<
      Array<{
        id: string;
        email: string;
        name: string | null;
      }>
    >`
      SELECT 
        au.id,
        au.email,
        up.name
      FROM auth_users_view au
      LEFT JOIN user_profiles up
        ON up.user_id = au.id
      WHERE au.email ~* ${pattern}
      ORDER BY au.email ASC
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    return rows.map(r => ({
      userId: r.id,
      email: r.email,
      name: r.name ?? null,
    }));
  }
}
