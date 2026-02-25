import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Delete,
  Put,
} from '@nestjs/common';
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
import { FindProfileUseCase } from '@/profile/application/use-cases/find-profile.use-case';
import { DeleteUserUseCase } from '@/profile/application/use-cases/delete-user.use-case';
import { UpdateProfileDto } from '@/profile/presentation/dtos/update-profile.dto';
import { UpdateProfileUseCase } from '@/profile/application/use-cases/update-profile.use-case';
import { UserProfileType } from '@prisma/client';

@ApiTags('Profiles')
@ApiBearerAuth()
@Controller('profiles')
@UseGuards(SupabaseAuthGuard)
export class ProfileController {
  constructor(
    private readonly createProfileUseCase: CreateProfileUseCase,
    private readonly findProfileUseCase: FindProfileUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
  ) {}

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

  @ApiOperation({ summary: 'Get profile for user' })
  @ApiResponse({
    status: 200,
    description: 'Profile found successfully',
    type: ProfileSerializer,
  })
  @ApiResponse({
    status: 404,
    description: 'Profile not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Valid admin token required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not an admin',
  })
  @Get()
  getMyProfile(@Req() req: Request & { user: RequestUser }) {
    return this.findProfileUseCase.execute(req.user.id, [
      UserProfileType.customer,
      UserProfileType.ambassador,
    ]);
  }

  @Put()
  @ApiOperation({ summary: 'Update profile for user' })
  @ApiBody({
    type: UpdateProfileDto,
    description: 'Profile update data. Only name and avatar are supported.',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    type: ProfileSerializer,
  })
  @ApiResponse({
    status: 404,
    description: 'Profile not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Valid authentication token required',
  })
  async updateMyProfile(
    @Body() updateProfileDto: UpdateProfileDto,
    @Req() req: Request & { user: RequestUser },
  ) {
    const profile = await this.findProfileUseCase.execute(req.user.id, [
      UserProfileType.customer,
      UserProfileType.ambassador,
    ]);

    return this.updateProfileUseCase.execute(profile.id, {
      name: updateProfileDto.name,
      avatar: updateProfileDto.avatar,
    });
  }

  @Delete()
  @ApiOperation({ summary: 'Delete user profile(s)' })
  @ApiResponse({
    status: 200,
    description: 'User successfully deleted',
  })
  @ApiResponse({
    status: 404,
    description: 'Profile not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Valid authentication token required',
  })
  async deleteUser(@Req() req: Request & { user: RequestUser }) {
    await this.deleteUserUseCase.execute(req.user.id);
    return { message: 'User successfully deleted' };
  }
}
