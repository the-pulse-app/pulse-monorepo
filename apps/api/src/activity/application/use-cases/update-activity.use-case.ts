import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityDomainService } from '@/activity/domain/services/activity.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { UpdateActivityRequestDto } from '@/activity/presentation/dtos/update-activity.dto';
import { UpdateActivityResponse } from '@/activity/application/types/activity.types';
import { normalizeActivityTitle } from '@/activity/domain/utils/normalize-activity-title';

@Injectable()
export class UpdateActivityUseCase {
  constructor(
    private readonly activityDomainService: ActivityDomainService,
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async execute(
    id: string,
    updateActivityDto: UpdateActivityRequestDto,
  ): Promise<UpdateActivityResponse> {
    // Check if activity exists
    const existingActivity = await this.activityRepository.findById(id);

    const normalizedUpdatePayload: UpdateActivityRequestDto = {
      ...updateActivityDto,
    };

    if (updateActivityDto.startDate) {
      normalizedUpdatePayload.startDate = new Date(updateActivityDto.startDate);
    }

    if (updateActivityDto.endDate) {
      normalizedUpdatePayload.endDate = new Date(updateActivityDto.endDate);
    }

    const conflictingActivity =
      typeof normalizedUpdatePayload.title === 'string'
        ? await this.activityRepository.findDuplicateByNormalizedTitle({
            normalizedTitle: normalizeActivityTitle(
              normalizedUpdatePayload.title,
            ),
            excludeId: id,
          })
        : null;

    // Validate activity update using domain service
    const { canUpdate, reason } =
      this.activityDomainService.validateActivityUpdate(
        existingActivity,
        normalizedUpdatePayload,
        conflictingActivity,
      );

    if (!canUpdate) {
      throw new HttpException(
        reason || 'No se pudo actualizar la actividad',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Prepare update data
    const updateData: Record<string, unknown> = { ...normalizedUpdatePayload };

    // Handle category connection if provided
    if (normalizedUpdatePayload.categoryId) {
      updateData.category = {
        connect: { id: normalizedUpdatePayload.categoryId },
      };
      delete updateData.categoryId;
    }

    // Handle activity type connection if provided
    if (normalizedUpdatePayload.activityTypeId) {
      updateData.activityType = {
        connect: { id: normalizedUpdatePayload.activityTypeId },
      };
      delete updateData.activityTypeId;
    }

    // Handle location update if provided
    if (normalizedUpdatePayload.location) {
      updateData.location = {
        upsert: {
          create: {
            name: normalizedUpdatePayload.location.name,
            address: normalizedUpdatePayload.location.address,
            latitude: normalizedUpdatePayload.location.latitude,
            longitude: normalizedUpdatePayload.location.longitude,
          },
          update: {
            name: normalizedUpdatePayload.location.name,
            address: normalizedUpdatePayload.location.address,
            latitude: normalizedUpdatePayload.location.latitude,
            longitude: normalizedUpdatePayload.location.longitude,
          },
        },
      };
    }

    const nextStartDate =
      normalizedUpdatePayload.startDate ?? existingActivity?.startDate;
    const nextEndDate =
      normalizedUpdatePayload.endDate ?? existingActivity?.endDate;

    if (nextStartDate && nextEndDate) {
      updateData.duration = this.activityDomainService.calculateRoundedDuration(
        nextStartDate,
        nextEndDate,
      );
    }

    // Update activity
    const updatedActivity = await this.activityRepository.update(
      id,
      updateData as Parameters<ActivityRepositoryInterface['update']>[1],
    );

    return {
      message: 'Activity updated successfully',
      activity: updatedActivity,
    };
  }
}
