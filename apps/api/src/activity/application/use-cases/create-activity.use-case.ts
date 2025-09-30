import { Injectable, BadRequestException } from '@nestjs/common';
import { ActivityDomainService } from '@/activity/domain/services/activity.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { CreateActivityResponse } from '@/activity/application/types/activity.types';
import { CreateActivityRequestDto } from '@/activity/presentation/dtos/create-activity.dto';
import { ActivityStatus } from '@prisma/client';
import { InputJsonValue } from '@prisma/client/runtime/binary';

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
      title,
      date,
      description,
      banner,
      location,
      startDate,
      endDate,
      requiresDocumentation,
      requiredItems,
      includedItems,
      status,
      badge,
    } = createActivityDto;

    const normalizedStartDate = new Date(startDate);
    const normalizedEndDate = new Date(endDate);

    // Validate activity creation using domain service (business logic only)
    const { canCreate, reason } =
      this.activityDomainService.validateActivityCreation(
        normalizedStartDate,
        normalizedEndDate,
      );

    if (!canCreate) {
      throw new BadRequestException(reason || 'Activity cannot be created');
    }

    const duration = this.activityDomainService.calculateRoundedDuration(
      normalizedStartDate,
      normalizedEndDate,
    );

    // Save activity - using Prisma types!
    const savedActivity = await this.activityRepository.save({
      organizer: { connect: { id: organizerId } },
      category: { connect: { id: categoryId } },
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
      title,
      date,
      description,
      banner,
      startDate: normalizedStartDate,
      endDate: normalizedEndDate,
      duration: duration as unknown as InputJsonValue,
      requiresDocumentation: requiresDocumentation || false,
      requiredItems: requiredItems || undefined,
      includedItems: includedItems || undefined,
      status: status as ActivityStatus,
      badge,
    });

    return {
      message: 'Activity created successfully',
      activity: savedActivity,
    };
  }
}
