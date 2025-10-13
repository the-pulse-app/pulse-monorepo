//@typescript-eslint/no-unsafe-assignment
import { ActivityWithRelations } from '@/activity/domain/interfaces/activity.repository-interface';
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
import { ActivityDuration } from '@/activity/domain/types/activity-duration.type';

export class ActivitySerializer {
  static toResponseDto(activity: ActivityWithRelations): ActivityResponseDto {
    return {
      id: activity.id,
      organizerId: activity.organizerId,
      categoryId: activity.categoryId,
      title: activity.title,
      date: activity.date,
      description: activity.description,
      banner: activity.banner,
      location: activity.location
        ? {
            id: activity.location.id,
            name: activity.location.name,
            address: activity.location.address,
            latitude: activity.location.latitude,
            longitude: activity.location.longitude,
            createdAt: activity.location.createdAt,
            updatedAt: activity.location.updatedAt,
          }
        : null,
      startDate: activity.startDate,
      endDate: activity.endDate,
      duration: activity.duration as ActivityDuration | null,
      requiresDocumentation: activity.requiresDocumentation,
      requiredItems: activity.requiredItems as string[] | null,
      includedItems: activity.includedItems as string[] | null,
      status: activity.status,
      badge: activity.badge,
      createdAt: activity.createdAt,
      updatedAt: activity.updatedAt,
      highlighted: activity.highlighted,
      organizer: {
        id: activity.organizer.id,
        userType: activity.organizer.type,
        name: activity.organizer.name as string,
        avatar: activity.organizer.avatar as string,
      },
      category: {
        id: activity.category.id,
        name: activity.category.name,
      },
      hasSchedule: activity.hasSchedule,
      sellables: activity.sellables
        .filter((sellable) => sellable.visible)
        .map((sellable) => ({
          id: sellable.id,
          type: sellable.type,
          name: sellable.name,
          description: sellable.description,
          price: Number(sellable.price),
          quantity: sellable.quantity,
          transferable: sellable.transferable,
          visible: sellable.visible,
          minQuantity: sellable.minQuantity,
          maxQuantity: sellable.maxQuantity,
          step: sellable.step,
        })),
    };
  }

  static toListResponseDto(
    activities: ActivityWithRelations[],
  ): ActivityListResponseDto {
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
