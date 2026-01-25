import {
  Controller,
  Post,
  Body,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  UseGuards,
  Get,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CreateActivityUseCase } from '@/activity/application/use-cases/create-activity.use-case';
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
import { DeleteActivityResponseDto } from '@/activity/presentation/dtos/activity-response.dto';
import {
  ActivityAdminListResponseDto,
  ActivityAdminResponseDto,
} from '@/activity/presentation/dtos/activity-admin-response.dto';
import { ActivityOrdersAdminResponseDto } from '@/activity/presentation/dtos/activity-orders-admin.dto';
import { ActivityParticipantsAdminResponseDto } from '@/activity/presentation/dtos/activity-participants-admin.dto';
import { ActivitySerializer } from '@/activity/presentation/serializers/activity.serializer';
import { ActivityAdminSerializer } from '@/activity/presentation/serializers/activity-admin.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { FindActivityUseCase } from '@/activity/application/use-cases/find-activity.use-case';
import { FindActivityAdminUseCase } from '@/activity/application/use-cases/find-activity-admin.use-case';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

@ApiTags('activities-admin')
@Controller('activities-admin')
@UseGuards(SupabaseAuthGuard)
export class ActivityAdminController {
  constructor(
    private readonly createActivityUseCase: CreateActivityUseCase,
    private readonly updateActivityUseCase: UpdateActivityUseCase,
    private readonly deleteActivityUseCase: DeleteActivityUseCase,
    private readonly findActivityUseCase: FindActivityUseCase,
    private readonly findActivityAdminUseCase: FindActivityAdminUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get activities with aggregated data for admin' })
  @ApiResponse({
    status: 200,
    description: 'Activities with aggregated data retrieved successfully',
    type: ActivityAdminListResponseDto,
  })
  async findActivitiesByOrganizer(
    @CurrentUser() user: RequestUser,
  ): Promise<ActivityAdminListResponseDto> {
    const organizerId = user.profiles.organizer.id;

    const activities = organizerId
      ? await this.findActivityAdminUseCase.findByOrganizerWithAggregations(
          organizerId,
        )
      : await this.findActivityAdminUseCase.findAllWithAggregations();

    return ActivityAdminSerializer.toAdminListResponseDto(activities);
  }

  @Get(':id/details')
  @ApiOperation({ summary: 'Get activity details with aggregated data' })
  @ApiParam({
    name: 'id',
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity details with aggregated data retrieved successfully',
    type: ActivityAdminResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Activity not found',
  })
  async getActivityDetails(
    @Param('id') id: string,
  ): Promise<ActivityAdminResponseDto | null> {
    const activity =
      await this.findActivityAdminUseCase.findByIdWithAggregations(id);
    return activity
      ? ActivityAdminSerializer.toAdminResponseDto(activity)
      : null;
  }

  @Get(':id/orders')
  @ApiOperation({ summary: 'Get activity orders for admin table view' })
  @ApiParam({
    name: 'id',
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity orders retrieved successfully',
    type: ActivityOrdersAdminResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Activity not found',
  })
  async getActivityOrders(
    @Param('id') id: string,
  ): Promise<ActivityOrdersAdminResponseDto | null> {
    const [activity, orders] = await Promise.all([
      this.findActivityAdminUseCase.findByIdWithAggregations(id),
      this.findActivityAdminUseCase.findActivityOrders(id),
    ]);

    if (!activity) return null;

    return {
      activityId: activity.id,
      activityTitle: activity.title,
      totalOrders: activity._aggregations.approvedOrdersCount,
      totalRevenue: activity._aggregations.totalRevenue,
      participantCount: activity._aggregations.participantCount,
      orders: orders.map((order) => ({
        id: order.id,
        subtotal: Number(order.subtotal),
        service: Number(order.service),
        total: Number(order.total),
        status: order.status,
        date: order.date,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        user: {
          id: order.user.id,
          name: order.user.name,
          avatar: order.user.avatar,
          userId: order.user.userId,
        },
        items: order.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          totalPrice: Number(item.totalPrice),
          sellable: {
            id: item.sellable.id,
            name: item.sellable.name,
            type: item.sellable.type,
          },
        })),
      })),
    };
  }

  @Get(':id/participants')
  @ApiOperation({ summary: 'Get activity participants for admin view' })
  @ApiParam({
    name: 'id',
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity participants retrieved successfully',
    type: ActivityParticipantsAdminResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Activity not found',
  })
  async getActivityParticipants(
    @Param('id') id: string,
  ): Promise<ActivityParticipantsAdminResponseDto | null> {
    const participants =
      await this.findActivityAdminUseCase.findActivityParticipants(id);

    return {
      activityId: id,
      totalParticipants: participants.length,
      participants,
    };
  }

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
    @CurrentUser() user: RequestUser,
  ): Promise<CreateActivityResponseDto> {
    const organizerId = user.hasAdmin
      ? createActivityDto.organizerId
      : user.profiles.organizer.id;

    const result = await this.createActivityUseCase.execute({
      ...createActivityDto,
      organizerId,
    });
    return ActivitySerializer.toCreateResponseDto(result);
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
