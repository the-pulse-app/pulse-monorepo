import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CreateActivityTypeUseCase } from '../../application/use-cases/create-activity-type.use-case';
import { FindActivityTypeUseCase } from '../../application/use-cases/find-activity-type.use-case';
import { UpdateActivityTypeUseCase } from '../../application/use-cases/update-activity-type.use-case';
import { DeleteActivityTypeUseCase } from '../../application/use-cases/delete-activity-type.use-case';
import {
  CreateActivityTypeRequestDto,
  CreateActivityTypeResponseDto,
} from '../dtos/create-activity-type.dto';
import {
  UpdateActivityTypeRequestDto,
  UpdateActivityTypeResponseDto,
} from '../dtos/update-activity-type.dto';
import {
  ActivityTypeResponseDto,
  ActivityTypeListResponseDto,
} from '../dtos/activity-type-response.dto';
import { ActivityTypeSerializer } from '../serializers/activity-type.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';

@ApiTags('Admin - Activity Types')
@Controller('activity-types-admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.admin, UserProfileType.organizer) // TODO: Remove organizer
export class ActivityTypeAdminController {
  constructor(
    private readonly createActivityTypeUseCase: CreateActivityTypeUseCase,
    private readonly findActivityTypeUseCase: FindActivityTypeUseCase,
    private readonly updateActivityTypeUseCase: UpdateActivityTypeUseCase,
    private readonly deleteActivityTypeUseCase: DeleteActivityTypeUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new activity type' })
  @ApiResponse({
    status: 201,
    description: 'Activity type created successfully',
    type: CreateActivityTypeResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid activity type data or activity type already exists',
  })
  async createActivityType(
    @Body() createActivityTypeDto: CreateActivityTypeRequestDto,
  ): Promise<CreateActivityTypeResponseDto> {
    const result = await this.createActivityTypeUseCase.execute(
      createActivityTypeDto,
    );
    return ActivityTypeSerializer.toCreateResponseDto(result);
  }

  @Get()
  @ApiOperation({ summary: 'Get all activity types' })
  @ApiResponse({
    status: 200,
    description: 'Activity types retrieved successfully',
    type: ActivityTypeListResponseDto,
  })
  async findAllActivityTypes(): Promise<ActivityTypeListResponseDto> {
    const activityTypes = await this.findActivityTypeUseCase.findAll();
    return ActivityTypeSerializer.toListResponseDto(activityTypes);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get activity type by ID' })
  @ApiParam({
    name: 'id',
    description: 'Activity type UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity type found',
    type: ActivityTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Activity type not found' })
  async findActivityType(
    @Param('id') id: string,
  ): Promise<ActivityTypeResponseDto> {
    const activityType = await this.findActivityTypeUseCase.execute(id);
    return ActivityTypeSerializer.toResponseDto(activityType);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update activity type' })
  @ApiParam({
    name: 'id',
    description: 'Activity type UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity type updated successfully',
    type: UpdateActivityTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Activity type not found' })
  @ApiResponse({
    status: 400,
    description: 'Invalid activity type data or name already exists',
  })
  async updateActivityType(
    @Param('id') id: string,
    @Body() updateActivityTypeDto: UpdateActivityTypeRequestDto,
  ): Promise<UpdateActivityTypeResponseDto> {
    const result = await this.updateActivityTypeUseCase.execute(
      id,
      updateActivityTypeDto,
    );
    return ActivityTypeSerializer.toUpdateResponseDto(result);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete activity type' })
  @ApiParam({
    name: 'id',
    description: 'Activity type UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'Activity type deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Activity type not found' })
  async deleteActivityType(@Param('id') id: string): Promise<void> {
    await this.deleteActivityTypeUseCase.execute(id);
  }
}
