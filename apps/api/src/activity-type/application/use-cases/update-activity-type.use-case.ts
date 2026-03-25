import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityTypeDomainService } from '../../domain/services/activity-type.domain-service';
import { ActivityTypeRepositoryInterface } from '../../domain/interfaces/activity-type.repository-interface';
import { UpdateActivityTypeRequestDto } from '../../presentation/dtos/update-activity-type.dto';
import { UpdateActivityTypeResponse } from '../types/activity-type.types';

@Injectable()
export class UpdateActivityTypeUseCase {
  constructor(
    private readonly activityTypeDomainService: ActivityTypeDomainService,
    private readonly activityTypeRepository: ActivityTypeRepositoryInterface,
  ) {}

  async execute(
    id: string,
    updateActivityTypeDto: UpdateActivityTypeRequestDto,
  ): Promise<UpdateActivityTypeResponse> {
    const { name } = updateActivityTypeDto;

    // Find existing activity type
    const existingActivityType = await this.activityTypeRepository.findById(id);
    if (!existingActivityType) {
      throw new HttpException(
        'No encontramos el tipo de actividad',
        HttpStatus.NOT_FOUND,
      );
    }

    // Check if another activity type with same name exists
    const activityTypeWithSameName =
      await this.activityTypeRepository.findByName(name);

    // Validate activity type update using domain service
    const { canUpdate, reason } =
      this.activityTypeDomainService.validateActivityTypeUpdate(
        existingActivityType,
        name,
        activityTypeWithSameName,
      );

    if (!canUpdate) {
      throw new HttpException(
        reason || 'No se pudo actualizar el tipo de actividad',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Update activity type
    const updatedActivityType = await this.activityTypeRepository.update(id, {
      name,
    });

    return {
      message: 'Tipo de actividad actualizado con éxito',
      activityType: updatedActivityType,
    };
  }
}
