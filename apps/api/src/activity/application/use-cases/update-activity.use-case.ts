import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityDomainService } from '@/activity/domain/services/activity.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { UpdateActivityRequestDto } from '@/activity/presentation/dtos/update-activity.dto';
import { UpdateActivityResponse } from '@/activity/application/types/activity.types';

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

    // Validate activity update using domain service
    const { canUpdate, reason } =
      this.activityDomainService.validateActivityUpdate(
        existingActivity,
        updateActivityDto,
      );

    if (!canUpdate) {
      throw new HttpException(
        reason || 'Activity cannot be updated',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Prepare update data
    const updateData: any = { ...updateActivityDto };

    // Handle category connection if provided
    if (updateActivityDto.categoryId) {
      updateData.category = { connect: { id: updateActivityDto.categoryId } };
      delete updateData.categoryId;
    }

    // Handle location update if provided
    if (updateActivityDto.location) {
      updateData.location = {
        upsert: {
          create: {
            name: updateActivityDto.location.name,
            address: updateActivityDto.location.address,
            latitude: updateActivityDto.location.latitude,
            longitude: updateActivityDto.location.longitude,
          },
          update: {
            name: updateActivityDto.location.name,
            address: updateActivityDto.location.address,
            latitude: updateActivityDto.location.latitude,
            longitude: updateActivityDto.location.longitude,
          },
        },
      };
      delete updateData.location;
    }

    // Update activity
    const updatedActivity = await this.activityRepository.update(
      id,
      updateData,
    );

    return {
      message: 'Activity updated successfully',
      activity: updatedActivity,
    };
  }
}
