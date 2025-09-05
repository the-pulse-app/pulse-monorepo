import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { Prisma, Activity } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { ActivityStatus } from '@/activity/application/types/activity.types';

@Injectable()
export class ActivityPrismaRepository implements ActivityRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  save(data: Prisma.ActivityCreateInput): Promise<Activity> {
    return this.prisma.activity.create({
      data: {
        id: uuidv4(),
        ...data,
      },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
    });
  }

  findById(id: string): Promise<Activity | null> {
    return this.prisma.activity.findUnique({
      where: { id },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
    });
  }

  findByOrganizer(organizerId: string): Promise<Activity[]> {
    return this.prisma.activity.findMany({
      where: { organizerId },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByCategory(categoryId: string): Promise<Activity[]> {
    return this.prisma.activity.findMany({
      where: { categoryId },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByStatus(status: string): Promise<Activity[]> {
    return this.prisma.activity.findMany({
      where: { status },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findAll(): Promise<Activity[]> {
    return this.prisma.activity.findMany({
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  update(id: string, data: Prisma.ActivityUpdateInput): Promise<Activity> {
    return this.prisma.activity.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.activity.delete({
      where: { id },
    });
  }

  findByDateRange(startDate: Date, endDate: Date): Promise<Activity[]> {
    return this.prisma.activity.findMany({
      where: {
        AND: [{ startDate: { gte: startDate } }, { endDate: { lte: endDate } }],
      },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findUpcoming(): Promise<Activity[]> {
    const now = new Date();
    return this.prisma.activity.findMany({
      where: {
        startDate: { gt: now },
        status: ActivityStatus.PUBLISHED,
      },
      include: {
        organizer: true,
        category: true,
        accessTypes: true,
        addons: true,
      },
      orderBy: { startDate: 'asc' },
    });
  }
}
