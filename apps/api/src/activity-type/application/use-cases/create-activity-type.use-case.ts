import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityTypeDomainService } from '../../domain/services/activity-type.domain-service';
import { ActivityTypeRepositoryInterface } from '../../domain/interfaces/activity-type.repository-interface';
import { CreateActivityTypeRequestDto } from '../../presentation/dtos/create-activity-type.dto';
import { CreateActivityTypeResponse } from '../types/activity-type.types';

@Injectable()
export class CreateActivityTypeUseCase {
  constructor(
    private readonly activityTypeDomainService: ActivityTypeDomainService,
    private readonly activityTypeRepository: ActivityTypeRepositoryInterface,
  ) {}

  async execute(
    createActivityTypeDto: CreateActivityTypeRequestDto,
  ): Promise<CreateActivityTypeResponse> {
    const { name } = createActivityTypeDto;

    // Check if activity type with same name exists
    const existingActivityType =
      await this.activityTypeRepository.findByName(name);

    // Validate activity type creation using domain service
    const { canCreate, reason } =
      this.activityTypeDomainService.validateActivityTypeCreation(
        existingActivityType,
      );

    if (!canCreate) {
      throw new HttpException(
        reason || 'Activity type not created',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Save activity type - using Prisma types!
    const savedActivityType = await this.activityTypeRepository.save({ name });

    return {
      message: 'Activity type created successfully',
      activityType: savedActivityType,
    };
  }
}
