import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { SearchUserByEmailUseCase } from '@/profile/application/use-cases/search-user-by-email.use-case';
import { UserSearchResponseDto } from '../dtos/user-search-response.dto';
import { UserSearchQueryDto } from '../dtos/user-search-query.dto';
import { UserProfileType } from '@prisma/client';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly searchUserByEmailUseCase: SearchUserByEmailUseCase) {}

  @Get('search')
  @ApiOperation({ summary: 'Search user by email (public: customer+ambassador)' })
  @ApiQuery({ name: 'email', required: true })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({
    name: 'userType',
    required: false,
    description: 'Filter by user profile type',
    enum: UserProfileType,
  })
  @ApiQuery({
    name: 'role',
    required: false,
    description: 'Alias of userType',
    enum: UserProfileType,
  })
  @ApiQuery({
    name: 'onlyAmbassadors',
    required: false,
    description: 'When true, returns only ambassadors',
  })
  @ApiResponse({ status: 200, type: UserSearchResponseDto, isArray: true })
  async search(@Query() query: UserSearchQueryDto): Promise<UserSearchResponseDto[]> {
    return this.searchUserByEmailUseCase.execute({
      ...query,
      types: [UserProfileType.customer, UserProfileType.ambassador], 
    });
  }
}
