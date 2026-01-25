import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { SearchUserByEmailUseCase } from '@/profile/application/use-cases/search-user-by-email.use-case';
import { UserSearchResponseDto } from '../dtos/user-search-response.dto';
import { UserSearchQueryDto } from '../dtos/user-search-query.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly searchUserByEmailUseCase: SearchUserByEmailUseCase) {}

  @Get('search')
  @ApiOperation({ summary: 'Search user by email (partial)' })
  @ApiQuery({ name: 'email', required: true, description: 'Partial email query (min 3 chars)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default 20, max 100)' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default 1)' })
  @ApiResponse({ status: 200, type: UserSearchResponseDto, isArray: true })
  async search(@Query() query: UserSearchQueryDto): Promise<UserSearchResponseDto[]> {
    return this.searchUserByEmailUseCase.execute(query);
  }
}
