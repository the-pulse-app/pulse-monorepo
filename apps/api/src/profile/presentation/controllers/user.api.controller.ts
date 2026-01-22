import { Controller, Get, Query, UseGuards, BadRequestException, NotFoundException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { SearchUserByEmailUseCase } from '@/profile/application/use-cases/search-user-by-email.use-case';
import { UserSearchResponseDto } from '../dtos/user-search-response.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly searchUserByEmailUseCase: SearchUserByEmailUseCase) {}

  @Get('search')
  @ApiOperation({ summary: 'Search user by email (partial)' })
  @ApiQuery({ name: 'email', required: true, description: 'Partial email query (min 3 chars)' })
  @ApiResponse({ status: 200, type: UserSearchResponseDto, isArray: true })
  async search(@Query('email') email: string): Promise<UserSearchResponseDto[]> {
    if (!email || !email.trim()) throw new BadRequestException('email is required');
    return this.searchUserByEmailUseCase.execute(email);
  }
}
