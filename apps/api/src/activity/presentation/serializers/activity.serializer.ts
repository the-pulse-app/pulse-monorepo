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
  static toResponseDto(
    activity: ActivityWithRelations,
    options: {
      useNextSlotDate?: boolean;
      includeHiddenSellables?: boolean;
      includePastSchedules?: boolean;
    } = {},
  ): ActivityResponseDto {
    const useNextSlotDate = options.useNextSlotDate ?? true;
    const includeHiddenSellables = options.includeHiddenSellables ?? false;
    const includePastSchedules = options.includePastSchedules ?? false;
    const nextSlotStartDate = useNextSlotDate
      ? this.getNextAvailableSlotStartDate(activity)
      : null;
    const schedules = activity.schedules
      ?.map((schedule) =>
        this.mapSchedule(schedule, {
          includePastSchedules,
        }),
      )
      .filter((schedule): schedule is ScheduleResponseDto => schedule !== null);

    return {
      id: activity.id,
      organizerId: activity.organizerId,
      categoryId: activity.categoryId,
      activityTypeId: activity.activityTypeId,
      title: activity.title,
      date: activity.date,
      description: activity.description,
      banner: activity.banner,
      images:
        activity.images.length > 0
          ? activity.images
          : activity.banner
            ? [activity.banner]
            : [],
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
      startDate: nextSlotStartDate ?? activity.startDate,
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
      isHidden: activity.isHidden,
      organizer: activity.organizer.organization
        ? {
            id: activity.organizer.organization.id,
            name: activity.organizer.organization.name,
            avatar: activity.organizer.organization.avatar as string,
            phone: activity.organizer.organization.phone as string,
            contactEmail: activity.organizer.organization
              .contactEmail as string,
            website: activity.organizer.organization.website as string,
            address: activity.organizer.organization.address as string,
            description: activity.organizer.organization.description as string,
            bankTransferEnabled:
              activity.organizer.organization.bankTransferEnabled,
            bankTransferInstructionsMarkdown:
              activity.organizer.organization.bankTransferInstructionsMarkdown,
            socialLinks: activity.organizer.organization.socialLinks as Record<
              string,
              string
            >,
          }
        : {
            id: activity.organizer.id,
            userType: activity.organizer.type,
            name: activity.organizer.name as string,
            avatar: activity.organizer.avatar as string,
            bankTransferEnabled: false,
            bankTransferInstructionsMarkdown: null,
          },
      category: {
        id: activity.category.id,
        name: activity.category.name,
      },
      activityType: activity.activityType
        ? {
            id: activity.activityType.id,
            name: activity.activityType.name,
          }
        : null,
      hasLinkedMercadoPagoAccount: false,
      sellables: activity.sellables
        .filter((sellable) => includeHiddenSellables || sellable.visible)
        .map((sellable) => SellableSerializer.toResponseDto(sellable)),
      schedules,
      locationName: activity.locationName,
    };
  }

  private static mapSchedule(
    schedule: NonNullable<ActivityWithRelations['schedules']>[number],
    options: {
      includePastSchedules: boolean;
    },
  ): ScheduleResponseDto | null {
    const scheduleSlots = this.getVisibleScheduleSlots(
      schedule.scheduleSlots ?? [],
      options.includePastSchedules,
    );

    if (!options.includePastSchedules && scheduleSlots.length === 0) {
      return null;
    }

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
      slots: scheduleSlots.map((slot) => this.mapScheduleSlot(slot)),
    };
  }

  private static mapScheduleSlot(
    slot: NonNullable<
      NonNullable<ActivityWithRelations['schedules']>[number]['scheduleSlots']
    >[number],
  ): ScheduleSlotResponseDto {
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

  private static getNextAvailableSlotStartDate(
    activity: ActivityWithRelations,
  ): Date | null {
    if (!activity.schedules || activity.schedules.length === 0) {
      return null;
    }

    const now = new Date();
    const upcomingSlots = activity.schedules
      .flatMap((schedule) => schedule.scheduleSlots ?? [])
      .filter(
        (slot) =>
          slot.startDate > now && slot.isActive && slot.availableOccupancy > 0,
      )
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    return upcomingSlots[0]?.startDate ?? null;
  }

  private static getVisibleScheduleSlots(
    scheduleSlots: NonNullable<
      NonNullable<ActivityWithRelations['schedules']>[number]['scheduleSlots']
    >,
    includePastSchedules: boolean,
  ) {
    if (includePastSchedules) {
      return scheduleSlots;
    }

    const now = new Date();
    return scheduleSlots.filter((slot) => slot.startDate > now);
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
