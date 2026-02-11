import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Query,
  Body,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { FindAmbassadorCodesAdminUseCase } from '@/ambassador-codes/application/use-cases/find-ambassador-codes-admin.use-case';
import { CreateAmbassadorCodeUseCase } from '@/ambassador-codes/application/use-cases/create-ambassador-code.use-case';
import {
  AmbassadorCodeAdminListResponseDto,
} from '@/ambassador-codes/presentation/dtos/ambassador-code-admin.dto';
import {
  CreateAmbassadorCodeRequestDto,
  CreateAmbassadorCodeResponseDto,
} from '@/ambassador-codes/presentation/dtos/create-ambassador-code.dto';
import { AmbassadorCodeSerializer } from '@/ambassador-codes/presentation/serializers/ambassador-code.serializer';

@ApiTags('Admin - Ambassador Codes')
@Controller('admin/ambassador-codes')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.admin, UserProfileType.organizer)
export class AmbassadorCodesAdminController {
  constructor(
    private readonly findAmbassadorCodesAdminUseCase: FindAmbassadorCodesAdminUseCase,
    private readonly createAmbassadorCodeUseCase: CreateAmbassadorCodeUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get ambassador codes with filters' })
  @ApiQuery({
    name: 'activityId',
    required: false,
    description: 'Filter by activity ID',
  })
  @ApiQuery({
    name: 'organizerId',
    required: false,
    description: 'Filter by organizer ID (admin only)',
  })
  @ApiQuery({
    name: 'ambassadorId',
    required: false,
    description: 'Filter by ambassador ID',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Filter by active status',
  })
  @ApiQuery({
    name: 'code',
    required: false,
    description: 'Filter by code (partial match)',
  })
  @ApiResponse({
    status: 200,
    description: 'Ambassador codes retrieved successfully',
    type: AmbassadorCodeAdminListResponseDto,
  })
  async findAll(
    @CurrentUser() user: RequestUser,
    @Query('activityId') activityId?: string,
    @Query('organizerId') organizerId?: string,
    @Query('ambassadorId') ambassadorId?: string,
    @Query('isActive') isActive?: string,
    @Query('code') code?: string,
  ): Promise<AmbassadorCodeAdminListResponseDto> {
    const resolvedOrganizerId = user.hasAdmin
      ? organizerId
      : user.profiles.organizer?.id;

    const codes = await this.findAmbassadorCodesAdminUseCase.execute({
      activityId,
      organizerId: resolvedOrganizerId,
      ambassadorId,
      isActive: typeof isActive === 'string' ? isActive === 'true' : undefined,
      code,
    });

    return AmbassadorCodeSerializer.toAdminListResponse(codes);
  }

  @Post()
  @ApiOperation({ summary: 'Create ambassador code for activity' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Ambassador code created successfully',
    type: CreateAmbassadorCodeResponseDto,
  })
  async create(
    @CurrentUser() user: RequestUser,
    @Body() body: CreateAmbassadorCodeRequestDto,
  ): Promise<CreateAmbassadorCodeResponseDto> {
    const createdByUserId = user.hasAdmin
      ? user.profiles.admin?.id
      : user.profiles.organizer?.id;

    if (!createdByUserId) {
      throw new BadRequestException('User profile not found');
    }

    const organizerId = user.hasAdmin ? undefined : user.profiles.organizer?.id;
    if (!user.hasAdmin && !organizerId) {
      throw new BadRequestException('Organizer profile not found');
    }

    const created = await this.createAmbassadorCodeUseCase.execute({
      activityId: body.activityId,
      ambassadorId: body.ambassadorId,
      code: body.code,
      discountType: body.discountType,
      discountValue: body.discountValue,
      expiresAt: body.expiresAt,
      createdByUserId,
      organizerId,
      isAdmin: user.hasAdmin,
    });

    return {
      message: 'Ambassador code created successfully',
      ambassadorCodeId: created.id,
    };
  }
}
