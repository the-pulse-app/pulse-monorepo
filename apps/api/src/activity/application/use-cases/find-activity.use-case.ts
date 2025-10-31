import { Injectable } from '@nestjs/common';
import {
  ActivityRepositoryInterface,
  ActivityFilters,
} from '@/activity/domain/interfaces/activity.repository-interface';
import {
  FindActivityResponse,
  FindActivitiesResponse,
} from '@/activity/application/types/activity.types';

@Injectable()
export class FindActivityUseCase {
  constructor(
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async findById(id: string): Promise<FindActivityResponse> {
    const activity = await this.activityRepository.findById(id);
    return { activity };
  }

  async findAll(): Promise<FindActivitiesResponse> {
    const activities = await this.activityRepository.findAll();
    return { activities };
  }

  async findByOrganizer(organizerId: string): Promise<FindActivitiesResponse> {
    const activities =
      await this.activityRepository.findByOrganizer(organizerId);
    return { activities };
  }

  async findByCategory(categoryId: string): Promise<FindActivitiesResponse> {
    const activities = await this.activityRepository.findByCategory(categoryId);
    return { activities };
  }

  async findByActivityType(
    activityTypeId: string,
  ): Promise<FindActivitiesResponse> {
    const activities =
      await this.activityRepository.findByActivityType(activityTypeId);
    return { activities };
  }

  async findByStatus(status: string): Promise<FindActivitiesResponse> {
    const activities = await this.activityRepository.findByStatus(status);
    return { activities };
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<FindActivitiesResponse> {
    const activities = await this.activityRepository.findByDateRange(
      startDate,
      endDate,
    );
    return { activities };
  }

  async findUpcoming(highlighted?: boolean): Promise<FindActivitiesResponse> {
    const activities = await this.activityRepository.findUpcoming(highlighted);
    return { activities };
  }

  async findByActivityType(
    activityTypeId: string,
  ): Promise<FindActivitiesResponse> {
    const activities =
      await this.activityRepository.findByActivityType(activityTypeId);
    return { activities };
  }

  async findWithFilters(
    filters: ActivityFilters,
  ): Promise<FindActivitiesResponse> {
    const activities = await this.activityRepository.findWithFilters(filters);
    return { activities };
  }
}
