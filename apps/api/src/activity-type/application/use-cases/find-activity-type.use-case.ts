import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityTypeRepositoryInterface } from '../../domain/interfaces/activity-type.repository-interface';
import { ActivityType } from '@prisma/client';

@Injectable()
export class FindActivityTypeUseCase {
  constructor(
    private readonly activityTypeRepository: ActivityTypeRepositoryInterface,
  ) {}

  async execute(id: string): Promise<ActivityType> {
    const activityType = await this.activityTypeRepository.findById(id);

    if (!activityType) {
      throw new HttpException(
        'No encontramos el tipo de actividad',
        HttpStatus.NOT_FOUND,
      );
    }

    return activityType;
  }

  async findAll(): Promise<ActivityType[]> {
    return this.activityTypeRepository.findAll();
  }
}
