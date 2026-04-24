import { Injectable, BadRequestException } from '@nestjs/common';
import { ActivityDomainService } from '@/activity/domain/services/activity.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { CreateActivityResponse } from '@/activity/application/types/activity.types';
import { CreateActivityRequestDto } from '@/activity/presentation/dtos/create-activity.dto';
import { InputJsonValue } from '@prisma/client/runtime/binary';
import { normalizeActivityTitle } from '@/activity/domain/utils/normalize-activity-title';

@Injectable()
export class CreateActivityUseCase {
  constructor(
    private readonly activityDomainService: ActivityDomainService,
    private readonly activityRepository: ActivityRepositoryInterface,
  ) {}

  async execute(
    createActivityDto: CreateActivityRequestDto,
  ): Promise<CreateActivityResponse> {
    const {
      organizerId,
      categoryId,
      activityTypeId,
      title,
      date,
      description,
      banner,
      images,
      location,
      locationName,
      startDate,
      endDate,
      requiresDocumentation,
      requiredItems,
      includedItems,
      status,
      badge,
      highlighted,
      isHidden,
    } = createActivityDto;

    const normalizedDate = new Date(date);
    const normalizedStartDate = new Date(startDate);
    const normalizedEndDate = new Date(endDate);
    const normalizedTitle = normalizeActivityTitle(title);
    const conflictingActivity =
      await this.activityRepository.findDuplicateByNormalizedTitle({
        normalizedTitle,
      });

    // Validate activity creation using domain service (business logic only)
    const { canCreate, reason } =
      this.activityDomainService.validateActivityCreation(
        normalizedStartDate,
        normalizedEndDate,
        conflictingActivity,
      );

    if (!canCreate) {
      throw new BadRequestException(reason || 'No se pudo crear la actividad');
    }

    const duration = this.activityDomainService.calculateRoundedDuration(
      normalizedStartDate,
      normalizedEndDate,
    );

    const savedActivity = await this.activityRepository.save({
      organizer: { connect: { id: organizerId } },
      category: { connect: { id: categoryId } },
      activityType: activityTypeId
        ? { connect: { id: activityTypeId } }
        : undefined,
      location: location
        ? {
            create: {
              name: location.name,
              address: location.address,
              latitude: location.latitude,
              longitude: location.longitude,
            },
          }
        : undefined,
      locationName,
      title,
      date: normalizedDate,
      description,
      banner,
      images: images ?? undefined,
      startDate: normalizedStartDate,
      endDate: normalizedEndDate,
      duration: duration as unknown as InputJsonValue,
      requiresDocumentation: requiresDocumentation || false,
      requiredItems: requiredItems || undefined,
      includedItems: includedItems || undefined,
      status,
      badge,
      highlighted: highlighted || false,
      isHidden: isHidden || false,
    });

    return {
      message: 'Actividad creada con éxito',
      activity: savedActivity,
    };
  }
}
