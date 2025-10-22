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
import {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@/schedule/presentation/dtos/schedule-response.dto';
import { SellableSerializer } from '@/sellable/presentation/serializers/sellable.serializer';

export class ActivitySerializer {
  static toResponseDto(activity: ActivityWithRelations): ActivityResponseDto {
    const schedules = activity.schedules?.map((schedule) =>
      this.mapSchedule(schedule),
    );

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
      sellables: activity.sellables
        .filter((sellable) => sellable.visible)
        .map((sellable) => SellableSerializer.toResponseDto(sellable)),
      schedules,
      locationName: activity.locationName,
    };
  }

  private static mapSchedule(schedule: any): ScheduleResponseDto {
    return {
      id: schedule.id,
      activityId: schedule.activityId,
      type: schedule.type,
      name: schedule.name ?? null,
      description: schedule.description ?? null,
      startDate: schedule.startDate ?? null,
      endDate: schedule.endDate ?? null,
      occurrences: schedule.occurrences ?? null,
      recurrencePattern: schedule.recurrencePattern ?? null,
      recurrenceStart: schedule.recurrenceStart ?? null,
      recurrenceEnd: schedule.recurrenceEnd ?? null,
      recurrenceConfig: schedule.recurrenceConfig ?? null,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
      slots: schedule.scheduleSlots
        ? schedule.scheduleSlots.map((slot: any) => this.mapScheduleSlot(slot))
        : [],
    };
  }

  private static mapScheduleSlot(slot: any): ScheduleSlotResponseDto {
    return {
      id: slot.id,
      scheduleId: slot.scheduleId,
      startDate: slot.startDate,
      endDate: slot.endDate,
      maxOccupancy: slot.maxOccupancy,
      availableOccupancy: slot.availableOccupancy,
      isActive: slot.isActive,
      createdAt: slot.createdAt,
      updatedAt: slot.updatedAt,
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
