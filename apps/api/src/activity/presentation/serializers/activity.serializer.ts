/* eslint-disable @typescript-eslint/no-unsafe-assignment */
//@typescript-eslint/no-unsafe-assignment
import { Activity } from '@prisma/client';
import {
  ActivityResponseDto,
  ActivityListResponseDto,
  DeleteActivityResponseDto,
} from '@/activity/presentation/dtos/activity-response.dto';
import { CreateActivityResponseDto } from '@/activity/presentation/dtos/create-activity.dto';
import { UpdateActivityResponseDto } from '@/activity/presentation/dtos/update-activity.dto';
import {
  CreateActivityResponse,
  UpdateActivityResponse,
  DeleteActivityResponse,
} from '@/activity/application/types/activity.types';

export class ActivitySerializer {
  static toResponseDto(activity: Activity): ActivityResponseDto {
    return {
      id: activity.id,
      organizerId: activity.organizerId,
      categoryId: activity.categoryId,
      date: activity.date,
      description: activity.description,
      banner: activity.banner,
      location: activity.location,
      startDate: activity.startDate,
      endDate: activity.endDate,
      requiresDocumentation: activity.requiresDocumentation,
      status: activity.status,
      badge: activity.badge,
      createdAt: activity.createdAt,
      updatedAt: activity.updatedAt,
    };
  }

  static toListResponseDto(activities: Activity[]): ActivityListResponseDto {
    return {
      activities: activities.map((activity) => this.toResponseDto(activity)),
    };
  }

  static toCreateResponseDto(
    response: CreateActivityResponse,
  ): CreateActivityResponseDto {
    return {
      message: response.message,
      activity: this.toResponseDto(response.activity),
    };
  }

  static toUpdateResponseDto(
    response: UpdateActivityResponse,
  ): UpdateActivityResponseDto {
    return {
      message: response.message,
      activity: this.toResponseDto(response.activity),
    };
  }

  static toDeleteResponseDto(
    response: DeleteActivityResponse,
  ): DeleteActivityResponseDto {
    return {
      message: response.message,
    };
  }
}
