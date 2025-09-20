import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { FindActivityUseCase } from '@/activity/application/use-cases/find-activity.use-case';
import {
  ActivityResponseDto,
  ActivityListResponseDto,
} from '@/activity/presentation/dtos/activity-response.dto';
import { ActivitySerializer } from '@/activity/presentation/serializers/activity.serializer';
import {
  SupabaseAuthGuard,
  BypassAuth,
} from '@/auth/guards/supabase-auth.guard';

@ApiTags('activities')
@Controller('activities')
export class ActivityController {
  constructor(private readonly findActivityUseCase: FindActivityUseCase) {}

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
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true)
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
  @ApiQuery({
    name: 'highlighted',
    required: false,
    description: 'Filter by highlighted',
    type: Boolean,
  })
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true)
  async findUpcomingActivities(
    @Query('highlighted') highlighted?: boolean,
  ): Promise<ActivityListResponseDto> {
    const result = await this.findActivityUseCase.findUpcoming(highlighted);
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
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true)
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
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true) // This will bypass authentication
  async findActivityById(
    @Param('id') id: string,
  ): Promise<ActivityResponseDto | null> {
    const result = await this.findActivityUseCase.findById(id);
    return result.activity
      ? ActivitySerializer.toResponseDto(result.activity)
      : null;
  }
}
