import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  ActivityRepositoryInterface,
  ActivityWithRelations,
} from '@/activity/domain/interfaces/activity.repository-interface';
import { ActivityStatus, Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { ActivityFilters } from '@/activity/application/use-cases/find-activity.use-case';

@Injectable()
export class ActivityPrismaRepository implements ActivityRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  save(data: Prisma.ActivityCreateInput): Promise<ActivityWithRelations> {
    return this.prisma.activity.create({
      data: {
        id: uuidv4(),
        ...data,
      },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
    });
  }

  findById(id: string): Promise<ActivityWithRelations | null> {
    return this.prisma.activity.findUnique({
      where: { id },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
    });
  }

  findByOrganizer(organizerId: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: { organizerId },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: {
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByCategory(categoryId: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: { categoryId },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: {
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByActivityType(activityTypeId: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: { activityTypeId },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: {
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findByStatus(status: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: { status: status as ActivityStatus },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: {
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  findAll(): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: {
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  update(
    id: string,
    data: Prisma.ActivityUpdateInput,
  ): Promise<ActivityWithRelations> {
    return this.prisma.activity.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.activity.delete({
      where: { id },
    });
  }

  findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: {
        AND: [{ startDate: { gte: startDate } }, { endDate: { lte: endDate } }],
      },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: true,
        schedules: {
          include: {
            scheduleSlots: {
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  async findUpcoming(highlighted?: boolean): Promise<ActivityWithRelations[]> {
    const now = new Date();
    const activities = await this.prisma.activity.findMany({
      where: {
        OR: [
          { startDate: { gt: now } },
          { schedules: { some: { endDate: { gt: now } } } },
        ],

        // status: ActivityStatus.PUBLISHED, //TODO: UNCOMMENT THIS AND VALIDATE
        // highlighted,
      },
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: { where: { visible: true } },
        schedules: {
          include: {
            scheduleSlots: {
              orderBy: { startDate: 'asc' },
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });

    return activities;
  }

  async findWithFilters(
    filters: ActivityFilters,
  ): Promise<ActivityWithRelations[]> {
    const where: Prisma.ActivityWhereInput = {};

    // Apply filters conditionally
    if (filters.organizerId) {
      where.organizerId = filters.organizerId;
    }

    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.activityTypeId) {
      where.activityTypeId = filters.activityTypeId;
    }

    if (filters.status) {
      where.status = filters.status as ActivityStatus;
    }

    if (filters.upcoming === true) {
      const now = new Date();
      where.OR = [
        { startDate: { gt: now } },
        { schedules: { some: { endDate: { gt: now } } } },
      ];
    }

    return this.prisma.activity.findMany({
      where,
      include: {
        organizer: true,
        category: true,
        activityType: true,
        location: true,
        sellables: { where: { visible: true } },
        schedules: {
          include: {
            scheduleSlots: {
              orderBy: { startDate: 'asc' },
              take: 1,
            },
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });
  }
}
