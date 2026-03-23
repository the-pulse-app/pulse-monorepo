import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UserProfileType } from '@prisma/client';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { Roles } from '@/auth/decorators/roles.decorator';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { SearchUserByEmailUseCase } from '@/profile/application/use-cases/search-user-by-email.use-case';
import { UserSearchQueryDto } from '@/profile/presentation/dtos/user-search-query.dto';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';

@ApiTags('Admin - Users')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.admin, UserProfileType.employer)
@Controller('users-admin')
export class UserAdminController {
  constructor(
    private readonly searchUserByEmailUseCase: SearchUserByEmailUseCase,
  ) {}

  @Get('search')
  @ApiOperation({
    summary:
      'Search user profiles with admin visibility rules (admins: all, employers: customers only)',
  })
  @ApiQuery({ name: 'type', required: false, enum: UserProfileType })
  @ApiQuery({ name: 'excludeCompanyId', required: false })
  @ApiQuery({ name: 'query', required: false })
  @ApiQuery({ name: 'email', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiResponse({ status: 200, type: UserSearchResponseDto, isArray: true })
  async search(
    @CurrentUser() user: RequestUser,
    @Query() query: UserSearchQueryDto,
  ): Promise<UserSearchResponseDto[]> {
    if (user.hasEmployer && !user.hasAdmin) {
      if (query.type && query.type !== UserProfileType.customer) {
        return [];
      }

      return this.searchUserByEmailUseCase.execute({
        ...query,
        allowEmptyQuery: true,
        types: [UserProfileType.customer],
      });
    }

    return this.searchUserByEmailUseCase.execute({
      ...query,
      allowEmptyQuery: true,
    });
  }
}
