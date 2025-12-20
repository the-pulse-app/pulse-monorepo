import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../prisma/prisma.service';
import { ActivityTypeRepositoryInterface } from '../../../../domain/interfaces/activity-type.repository-interface';
import { Prisma, ActivityType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ActivityTypePrismaRepository
  implements ActivityTypeRepositoryInterface
{
  constructor(private readonly prisma: PrismaService) {}

  async save(data: Prisma.ActivityTypeCreateInput): Promise<ActivityType> {
    return this.prisma.activityType.create({
      data: {
        id: uuidv4(),
        ...data,
      },
    });
  }

  async findById(id: string): Promise<ActivityType | null> {
    return this.prisma.activityType.findUnique({
      where: { id },
    });
  }

  async findByName(name: string): Promise<ActivityType | null> {
    return this.prisma.activityType.findFirst({
      where: { name },
    });
  }

  async findAll(): Promise<ActivityType[]> {
    return this.prisma.activityType.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(
    id: string,
    data: Prisma.ActivityTypeUpdateInput,
  ): Promise<ActivityType> {
    return this.prisma.activityType.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.activityType.delete({
      where: { id },
    });
  }
}
