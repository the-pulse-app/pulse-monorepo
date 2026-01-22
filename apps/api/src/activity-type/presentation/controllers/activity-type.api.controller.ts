import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FindActivityTypeUseCase } from '../../application/use-cases/find-activity-type.use-case';

import { ActivityTypeListResponseDto } from '../dtos/activity-type-response.dto';
import { ActivityTypeSerializer } from '../serializers/activity-type.serializer';
import {
  BypassAuth,
  SupabaseAuthGuard,
} from '@/auth/guards/supabase-auth.guard';

@ApiTags('Activity Types')
@Controller('activity-types')
@UseGuards(SupabaseAuthGuard)
@BypassAuth(true)
export class ActivityTypeController {
  constructor(
    private readonly findActivityTypeUseCase: FindActivityTypeUseCase,
  ) {}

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
}
