import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityTypeRepositoryInterface } from '../../domain/interfaces/activity-type.repository-interface';

@Injectable()
export class DeleteActivityTypeUseCase {
  constructor(
    private readonly activityTypeRepository: ActivityTypeRepositoryInterface,
  ) {}

  async execute(id: string): Promise<void> {
    // Check if activity type exists
    const existingActivityType = await this.activityTypeRepository.findById(id);
    if (!existingActivityType) {
      throw new HttpException(
        'No encontramos el tipo de actividad',
        HttpStatus.NOT_FOUND,
      );
    }

    // Delete the activity type
    await this.activityTypeRepository.delete(id);
  }
}
