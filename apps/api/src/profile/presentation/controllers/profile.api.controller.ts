import {
  BadRequestException,
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Delete,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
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
import { FileInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';
import { UploadMedicalCertificateUseCase } from '@/profile/application/use-cases/upload-medical-certificate.use-case';
import { ProfileMedicalCertificateUploadResponseDto } from '@/profile/presentation/dtos/profile-medical-certificate-upload-response.dto';

const storage = multer.memoryStorage();
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

function medicalCertificateFileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) {
  if (!/^application\/pdf$|^image\/(png|jpeg|jpg|webp)$/i.test(file.mimetype)) {
    return cb(
      new BadRequestException(
        'Only PDF, PNG, JPG, JPEG, or WebP files are allowed',
      ),
    );
  }

  cb(null, true);
}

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
    private readonly uploadMedicalCertificateUseCase: UploadMedicalCertificateUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user profile' })
  @ApiBody({
    type: CreateProfileDto,
    description:
      'Profile creation data. Public profile creation always creates a customer profile.',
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
      type: 'customer',
      name: createProfileDto.name,
      firstName: createProfileDto.firstName,
      lastName: createProfileDto.lastName,
      avatar: createProfileDto.avatar,
      documentType: createProfileDto.documentType,
      documentNumber: createProfileDto.documentNumber,
      birthDate: createProfileDto.birthDate,
      gender: createProfileDto.gender,
      phone: createProfileDto.phone,
      emergencyContactName: createProfileDto.emergencyContactName,
      emergencyContactRelationship:
        createProfileDto.emergencyContactRelationship,
      emergencyContactPhone: createProfileDto.emergencyContactPhone,
      emergencyContactStatus: createProfileDto.emergencyContactStatus,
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
    return this.findProfileUseCase.execute(
      req.user.id,
      [
        UserProfileType.customer,
        UserProfileType.ambassador,
        UserProfileType.employer,
      ],
      req.user.email,
    );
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
      firstName: updateProfileDto.firstName,
      lastName: updateProfileDto.lastName,
      avatar: updateProfileDto.avatar,
      documentType: updateProfileDto.documentType,
      documentNumber: updateProfileDto.documentNumber,
      birthDate: updateProfileDto.birthDate,
      gender: updateProfileDto.gender,
      phone: updateProfileDto.phone,
      emergencyContactName: updateProfileDto.emergencyContactName,
      emergencyContactRelationship:
        updateProfileDto.emergencyContactRelationship,
      emergencyContactPhone: updateProfileDto.emergencyContactPhone,
      emergencyContactStatus: updateProfileDto.emergencyContactStatus,
    });
  }

  @Post('medical-certificate')
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      limits: { fileSize: MAX_DOCUMENT_BYTES },
      fileFilter: medicalCertificateFileFilter,
    }),
  )
  @ApiOperation({
    summary: 'Upload medical certificate for the current profile',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Medical certificate uploaded successfully',
    type: ProfileMedicalCertificateUploadResponseDto,
  })
  async uploadMyMedicalCertificate(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request & { user: RequestUser },
  ) {
    if (!file) {
      throw new BadRequestException('El archivo es obligatorio');
    }

    const profile = await this.findProfileUseCase.execute(req.user.id, [
      UserProfileType.customer,
      UserProfileType.ambassador,
    ]);

    return this.uploadMedicalCertificateUseCase.execute({
      profileId: profile.id,
      file,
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
