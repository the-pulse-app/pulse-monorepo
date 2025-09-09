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
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateActivityUseCase } from '@/activity/application/use-cases/create-activity.use-case';
import { FindActivityUseCase } from '@/activity/application/use-cases/find-activity.use-case';
import { UpdateActivityUseCase } from '@/activity/application/use-cases/update-activity.use-case';
import { DeleteActivityUseCase } from '@/activity/application/use-cases/delete-activity.use-case';
import {
  CreateActivityRequestDto,
  CreateActivityResponseDto,
} from '@/activity/presentation/dtos/create-activity.dto';
import {
  UpdateActivityRequestDto,
  UpdateActivityResponseDto,
} from '@/activity/presentation/dtos/update-activity.dto';
import {
  ActivityResponseDto,
  ActivityListResponseDto,
  DeleteActivityResponseDto,
} from '@/activity/presentation/dtos/activity-response.dto';
import { ActivitySerializer } from '@/activity/presentation/serializers/activity.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';

@ApiTags('activities')
@Controller('activities')
@UseGuards(SupabaseAuthGuard)
export class ActivityController {
  constructor(
    private readonly createActivityUseCase: CreateActivityUseCase,
    private readonly findActivityUseCase: FindActivityUseCase,
    private readonly updateActivityUseCase: UpdateActivityUseCase,
    private readonly deleteActivityUseCase: DeleteActivityUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new activity' })
  @ApiResponse({
    status: 201,
    description: 'Activity created successfully',
    type: CreateActivityResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid activity data or validation failed',
  })
  @HttpCode(HttpStatus.CREATED)
  async createActivity(
    @Body() createActivityDto: CreateActivityRequestDto,
  ): Promise<CreateActivityResponseDto> {
    const result = await this.createActivityUseCase.execute(createActivityDto);
    return ActivitySerializer.toCreateResponseDto(result);
  }

  @Get()
  @ApiOperation({ summary: 'Get all activities' })
  @ApiResponse({
    status: 200,
    description: 'Activities retrieved successfully',
    type: ActivityListResponseDto,
  })
  @ApiQuery({
    name: 'organizerId',
    required: false,
    description: 'Filter by organizer ID',
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    description: 'Filter by category ID',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by status',
    enum: ['draft', 'published', 'cancelled', 'completed'],
  })
  @ApiQuery({
    name: 'upcoming',
    required: false,
    description: 'Get only upcoming activities',
    type: Boolean,
  })
  async findActivities(
    @Query('organizerId') organizerId?: string,
    @Query('categoryId') categoryId?: string,
    @Query('status') status?: string,
    @Query('upcoming') upcoming?: boolean,
  ): Promise<ActivityListResponseDto> {
    let result;

    if (upcoming === true) {
      result = await this.findActivityUseCase.findUpcoming();
    } else if (organizerId) {
      result = await this.findActivityUseCase.findByOrganizer(organizerId);
    } else if (categoryId) {
      result = await this.findActivityUseCase.findByCategory(categoryId);
    } else if (status) {
      result = await this.findActivityUseCase.findByStatus(status);
    } else {
      result = await this.findActivityUseCase.findAll();
    }

    return ActivitySerializer.toListResponseDto(result.activities);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming activities' })
  @ApiResponse({
    status: 200,
    description: 'Upcoming activities retrieved successfully',
    type: ActivityListResponseDto,
  })
  async findUpcomingActivities(): Promise<ActivityListResponseDto> {
    const result = await this.findActivityUseCase.findUpcoming();
    return ActivitySerializer.toListResponseDto(result.activities);
  }

  @Get('organizer/:organizerId')
  @ApiOperation({ summary: 'Get activities by organizer' })
  @ApiParam({
    name: 'organizerId',
    description: 'Organizer ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activities retrieved successfully',
    type: ActivityListResponseDto,
  })
  async findActivitiesByOrganizer(
    @Param('organizerId') organizerId: string,
  ): Promise<ActivityListResponseDto> {
    const result = await this.findActivityUseCase.findByOrganizer(organizerId);
    return ActivitySerializer.toListResponseDto(result.activities);
  }

  @Get('category/:categoryId')
  @ApiOperation({ summary: 'Get activities by category' })
  @ApiParam({
    name: 'categoryId',
    description: 'Category ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activities retrieved successfully',
    type: ActivityListResponseDto,
  })
  async findActivitiesByCategory(
    @Param('categoryId') categoryId: string,
  ): Promise<ActivityListResponseDto> {
    const result = await this.findActivityUseCase.findByCategory(categoryId);
    return ActivitySerializer.toListResponseDto(result.activities);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get activity by ID' })
  @ApiParam({
    name: 'id',
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity retrieved successfully',
    type: ActivityResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Activity not found',
  })
  async findActivityById(
    @Param('id') id: string,
  ): Promise<ActivityResponseDto | null> {
    const result = await this.findActivityUseCase.findById(id);
    return result.activity
      ? ActivitySerializer.toResponseDto(result.activity)
      : null;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update activity by ID' })
  @ApiParam({
    name: 'id',
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity updated successfully',
    type: UpdateActivityResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid activity data or validation failed',
  })
  @ApiResponse({
    status: 404,
    description: 'Activity not found',
  })
  async updateActivity(
    @Param('id') id: string,
    @Body() updateActivityDto: UpdateActivityRequestDto,
  ): Promise<UpdateActivityResponseDto> {
    const result = await this.updateActivityUseCase.execute(
      id,
      updateActivityDto,
    );
    return ActivitySerializer.toUpdateResponseDto(result);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete activity by ID' })
  @ApiParam({
    name: 'id',
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity deleted successfully',
    type: DeleteActivityResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete activity (validation failed)',
  })
  @ApiResponse({
    status: 404,
    description: 'Activity not found',
  })
  async deleteActivity(
    @Param('id') id: string,
  ): Promise<DeleteActivityResponseDto> {
    const result = await this.deleteActivityUseCase.execute(id);
    return ActivitySerializer.toDeleteResponseDto(result);
  }
}
