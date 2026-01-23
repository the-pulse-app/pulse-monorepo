import { Injectable } from '@nestjs/common';
import {
  ActivityRepositoryInterface,
  ActivityWithAggregations,
} from '@/activity/domain/interfaces/activity.repository-interface';

@Injectable()
export class FindActivityAdminUseCase {
  constructor(
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async findByOrganizerWithAggregations(
    organizerId: string,
  ): Promise<ActivityWithAggregations[]> {
    return this.activityRepository.findByOrganizerWithAggregations(organizerId);
  }

  async findAllWithAggregations(): Promise<ActivityWithAggregations[]> {
    return this.activityRepository.findAllWithAggregations();
  }

  async findByIdWithAggregations(
    id: string,
  ): Promise<ActivityWithAggregations | null> {
    return this.activityRepository.findByIdWithAggregations(id);
  }

  async findActivityOrders(activityId: string) {
    return this.activityRepository.findActivityOrders(activityId);
  }

  async findActivityParticipants(activityId: string) {
    return this.activityRepository.findActivityParticipants(activityId);
  }
}
