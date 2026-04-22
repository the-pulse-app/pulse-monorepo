import {
  Controller,
  Get,
  Param,
  ParseBoolPipe,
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
import { FindActivityUseCase } from '@/activity/application/use-cases/find-activity.use-case';
import {
  ActivityResponseDto,
  ActivityListResponseDto,
} from '@/activity/presentation/dtos/activity-response.dto';
import { ActivityServiceChargeResponseDto } from '@/activity/presentation/dtos/activity-service-charge-response.dto';
import { ActivitySerializer } from '@/activity/presentation/serializers/activity.serializer';
import {
  SupabaseAuthGuard,
  BypassAuth,
} from '@/auth/guards/supabase-auth.guard';
import { ActivityStatus } from '@prisma/client';
import { ServiceChargeService } from '@/service-charge/application/services/service-charge.service';
import { PaymentMethod } from '@/processors/domain/types/payment-method.type';

@ApiTags('activities')
@Controller('activities')
export class ActivityController {
  constructor(
    private readonly findActivityUseCase: FindActivityUseCase,
    private readonly serviceChargeService: ServiceChargeService,
  ) {}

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
    description: 'Filter by category ID (comma-separated for multiple)',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by status',
    enum: ActivityStatus,
  })
  @ApiQuery({
    name: 'upcoming',
    required: false,
    description: 'Get only upcoming activities',
    type: Boolean,
  })
  @ApiQuery({
    name: 'activityTypeId',
    required: false,
    description: 'Filter by activity type ID (comma-separated for multiple)',
  })
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true)
  async findActivities(
    @Query('organizerId') organizerId?: string,
    @Query('categoryId') categoryId?: string,
    @Query('status') status?: string,
    @Query('upcoming', new ParseBoolPipe({ optional: true }))
    upcoming?: boolean,
    @Query('activityTypeId') activityTypeId?: string,
  ): Promise<ActivityListResponseDto> {
    const categoryIds = categoryId
      ?.split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    const activityTypeIds = activityTypeId
      ?.split(',')
      .map((id) => id.trim())
      .filter(Boolean);

    const result = await this.findActivityUseCase.findWithFilters({
      organizerId,
      categoryId,
      categoryIds,
      activityTypeId,
      activityTypeIds,
      status,
      upcoming,
    });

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

  @Get(':id/service-charge')
  @ApiOperation({ summary: 'Get service charge rates by activity ID' })
  @ApiParam({
    name: 'id',
    description: 'Activity reference (UUID or normalized title)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Service charge rates retrieved successfully',
    type: ActivityServiceChargeResponseDto,
  })
  @ApiQuery({
    name: 'paymentMethod',
    required: false,
    enum: PaymentMethod,
    description: 'Payment method to resolve the displayed service charge for',
  })
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true)
  async findActivityServiceChargeById(
    @Param('id') id: string,
    @Query('paymentMethod') paymentMethod?: PaymentMethod,
  ): Promise<ActivityServiceChargeResponseDto> {
    const result = await this.findActivityUseCase.findByReference(id);
    if (!result.activity) {
      return this.serviceChargeService.getRatesByActivityId(
        id,
        paymentMethod ?? PaymentMethod.MERCADOPAGO,
      );
    }

    return this.serviceChargeService.getRatesByActivityId(
      result.activity.id,
      paymentMethod ?? PaymentMethod.MERCADOPAGO,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get activity by ID' })
  @ApiParam({
    name: 'id',
    description: 'Activity reference (UUID or normalized title)',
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
    const result = await this.findActivityUseCase.findByReference(id);
    if (!result.activity) {
      return null;
    }

    const activity = ActivitySerializer.toResponseDto(result.activity);
    const rates = await this.serviceChargeService.getRatesByActivityId(
      result.activity.id,
    );

    return {
      ...activity,
      hasLinkedMercadoPagoAccount: rates.hasLinkedMercadoPagoAccount,
    };
  }
}
