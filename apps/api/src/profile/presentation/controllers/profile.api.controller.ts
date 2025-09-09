import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { CreateProfileUseCase } from '@/profile/application/use-cases/create-profile.use-case';
import { CreateProfileDto } from '@/profile/presentation/dtos/create-profile.dto';
import { ProfileSerializer } from '@/profile/presentation/serializers/profile.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RequestUser } from '@/auth/types/request-user.interface';

@ApiTags('Profiles')
@ApiBearerAuth()
@Controller('profiles')
@UseGuards(SupabaseAuthGuard)
export class ProfileController {
  constructor(private readonly createProfileUseCase: CreateProfileUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user profile' })
  @ApiBody({
    type: CreateProfileDto,
    description:
      'Profile creation data. Type must be customer, ambassador, organizer, or owner (not admin).',
  })
  @ApiResponse({
    status: 201,
    description: 'Profile successfully created',
    type: ProfileSerializer,
  })
  @ApiResponse({
    status: 409,
    description: 'User already has a profile',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Valid authentication token required',
  })
  @ApiResponse({
    status: 400,
    description:
      'Bad Request - Invalid profile type or missing required fields',
  })
  async create(@Body() createProfileDto: CreateProfileDto, @Req() req) {
    const user = req.user as RequestUser;
    return this.createProfileUseCase.execute(user.id, {
      ...createProfileDto,
      type: 'customer',
    });
  }
}
