import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  UseGuards,
  BadRequestException,
  Param,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateProfileUseCase } from '@/profile/application/use-cases/create-profile.use-case';
import { FindProfileUseCase } from '@/profile/application/use-cases/find-profile.use-case';
import { UpdateProfileUseCase } from '@/profile/application/use-cases/update-profile.use-case';
import { CreateProfileDto } from '@/profile/presentation/dtos/create-profile.dto';
import { UpdateProfileDto } from '@/profile/presentation/dtos/update-profile.dto';
import { ProfileSerializer } from '@/profile/presentation/serializers/profile.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { UserProfileType } from '@prisma/client';
import { RequestUser } from '@/auth/types/request-user.interface';
import { DeleteProfileUseCase } from '@/profile/application/use-cases/delete-profile.use-case';
import { FindProfileByIdUseCase } from '@/profile/application/use-cases/find-profile-by-id.use-case';

@ApiTags('Admin - Profiles')
@ApiBearerAuth()
@Controller('profiles-admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
export class ProfileAdminController {
  constructor(
    private readonly createProfileUseCase: CreateProfileUseCase,
    private readonly findProfileUseCase: FindProfileUseCase,
    private readonly findProfileByIdUseCase: FindProfileByIdUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
    private readonly deleteProfileUseCase: DeleteProfileUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new profile (Admin only)' })
  @ApiBody({
    type: CreateProfileDto,
    description: 'Profile creation data',
  })
  @ApiResponse({
    status: 201,
    description: 'Profile successfully created',
    type: ProfileSerializer,
  })
  @Roles('admin')
  async createProfile(@Body() createProfileDto: CreateProfileDto) {
    if (!createProfileDto.userId) {
      throw new BadRequestException('El ID del usuario es obligatorio');
    }

    return this.createProfileUseCase.execute(
      createProfileDto.userId,
      createProfileDto,
      {
        allowManagedMedicalCertificateFields: true,
      },
    );
  }

  @Post('organizer')
  @ApiOperation({ summary: 'Create a new organizer profile (Admin only)' })
  @ApiBody({
    type: CreateProfileDto,
    description: 'Profile creation data. Type will be forced to organizer.',
  })
  @ApiResponse({
    status: 201,
    description: 'Organizer profile successfully created',
    type: ProfileSerializer,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Valid admin token required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not an admin',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid profile data',
  })
  async createOrganizer(@Body() createProfileDto: CreateProfileDto) {
    if (!createProfileDto.userId) {
      throw new BadRequestException('El ID del usuario es obligatorio');
    }
    // Force type to be organizer regardless of input
    return this.createProfileUseCase.execute(createProfileDto.userId, {
      ...createProfileDto,
      type: 'organizer',
    });
  }

  @Post('admin')
  @ApiOperation({ summary: 'Create a new admin profile (Admin only)' })
  @ApiBody({
    type: CreateProfileDto,
    description: 'Profile creation data. Type will be forced to admin.',
  })
  @ApiResponse({
    status: 201,
    description: 'Admin profile successfully created',
    type: ProfileSerializer,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Valid admin token required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not an admin',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid profile data',
  })
  @Roles('admin')
  async createAdmin(@Body() createProfileDto: CreateProfileDto) {
    // Force type to be admin regardless of input
    if (!createProfileDto.userId) {
      throw new BadRequestException('El ID del usuario es obligatorio');
    }
    return this.createProfileUseCase.execute(
      createProfileDto.userId,
      {
        ...createProfileDto,
        type: 'admin',
      },
      {
        allowManagedMedicalCertificateFields: true,
      },
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get my profile' })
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
  async getMyProfile(@Req() req: Request & { user: RequestUser }) {
    const user = req.user;
    return this.findProfileUseCase.execute(
      user.id,
      [
        UserProfileType.organizer,
        UserProfileType.admin,
        UserProfileType.employer,
      ],
      user.email,
    );
  }

  @Get('profile/:id')
  @ApiOperation({ summary: 'Get a profile by profile ID (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Profile found successfully',
    type: ProfileSerializer,
  })
  @ApiResponse({
    status: 404,
    description: 'Profile not found',
  })
  @Roles('admin')
  async getProfileById(@Param('id') profileId: string) {
    return this.findProfileByIdUseCase.execute(profileId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a profile by user ID (Admin only)' })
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
  @Roles('admin')
  async getProfileByUserId(@Param('id') userId: string) {
    return this.findProfileUseCase.execute(userId, [
      UserProfileType.customer,
      UserProfileType.ambassador,
      UserProfileType.organizer,
      UserProfileType.employer,
      UserProfileType.admin,
    ]);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a profile by ID (Admin only)' })
  @ApiBody({
    type: UpdateProfileDto,
    description: 'Profile update data',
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
    description: 'Unauthorized - Valid admin token required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not an admin',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid profile data',
  })
  async updateProfile(
    @Param('id') profileId: string,
    @Body() updateProfileDto: UpdateProfileDto,
    @Req() req: Request & { user: RequestUser },
  ) {
    const user = req.user;

    if (user.hasAdmin) {
      return this.updateProfileUseCase.execute(profileId, updateProfileDto, {
        allowManagedMedicalCertificateFields: true,
      });
    }

    return this.updateProfileUseCase.execute(
      user.profiles.organizer.id,
      updateProfileDto,
    );
  }

  @Delete('profile/:id')
  @ApiOperation({ summary: 'Delete a profile by profile ID (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Profile deleted successfully',
  })
  @Roles('admin')
  async deleteProfile(@Param('id') profileId: string) {
    await this.deleteProfileUseCase.execute(profileId);
    return { message: 'Profile deleted successfully' };
  }
}
