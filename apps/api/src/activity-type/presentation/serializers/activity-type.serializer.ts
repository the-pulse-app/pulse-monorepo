import { ActivityType } from '@prisma/client';
import {
  CreateActivityTypeResponse,
  UpdateActivityTypeResponse,
} from '../../application/types/activity-type.types';
import { UpdateActivityTypeResponseDto } from '../dtos/update-activity-type.dto';
import { CreateActivityTypeResponseDto } from '../dtos/create-activity-type.dto';
import {
  ActivityTypeResponseDto,
  ActivityTypeListResponseDto,
} from '../dtos/activity-type-response.dto';

export class ActivityTypeSerializer {
  static toResponseDto(
    this: void,
    activityType: ActivityType,
  ): ActivityTypeResponseDto {
    return {
      id: activityType.id,
      name: activityType.name,
      createdAt: activityType.createdAt.toISOString(),
      updatedAt: activityType.updatedAt.toISOString(),
    };
  }

  static toListResponseDto(
    activityTypes: ActivityType[],
  ): ActivityTypeListResponseDto {
    return {
      activityTypes: activityTypes.map((activityType) =>
        this.toResponseDto(activityType),
      ),
    };
  }

  static toCreateResponseDto(
    response: CreateActivityTypeResponse,
  ): CreateActivityTypeResponseDto {
    return {
      message: response.message,
      activityType: {
        id: response.activityType.id,
        name: response.activityType.name,
        createdAt: response.activityType.createdAt,
        updatedAt: response.activityType.updatedAt,
      },
    };
  }

  static toUpdateResponseDto(
    response: UpdateActivityTypeResponse,
  ): UpdateActivityTypeResponseDto {
    return {
      message: response.message,
      activityType: {
        id: response.activityType.id,
        name: response.activityType.name,
        createdAt: response.activityType.createdAt,
        updatedAt: response.activityType.updatedAt,
      },
    };
  }
}
