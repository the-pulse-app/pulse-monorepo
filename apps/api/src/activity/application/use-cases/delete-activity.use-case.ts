import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityDomainService } from '@/activity/domain/services/activity.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { DeleteActivityResponse } from '@/activity/application/types/activity.types';

@Injectable()
export class DeleteActivityUseCase {
  constructor(
    private readonly activityDomainService: ActivityDomainService,
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async execute(id: string): Promise<DeleteActivityResponse> {
    // Check if activity exists
    const existingActivity = await this.activityRepository.findById(id);

    // Validate activity deletion using domain service
    const { canCreate: canDelete, reason } =
      this.activityDomainService.validateActivityDeletion(existingActivity);

    if (!canDelete) {
      throw new HttpException(
        reason || 'Activity cannot be deleted',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Delete activity
    await this.activityRepository.delete(id);

    return {
      message: 'Activity deleted successfully',
    };
  }
}
