import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  ActivityFilters,
  ActivityRepositoryInterface,
  ActivityWithRelations,
  ActivityWithAggregations,
  ActivityOrderWithDetails,
} from '@/activity/domain/interfaces/activity.repository-interface';
import { ActivityStatus, Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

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
        organizer: {
          include: {
            organization: true,
          },
        },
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
        organizer: {
          include: {
            organization: true,
          },
        },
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
        organizer: {
          include: {
            organization: true,
          },
        },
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
      orderBy: { startDate: 'asc' },
    });
  }

  findByCategory(categoryId: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: { categoryId },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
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
        organizer: {
          include: {
            organization: true,
          },
        },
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
      orderBy: { startDate: 'asc' },
    });
  }

  findByStatus(status: string): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      where: { status: status as ActivityStatus },
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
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
      orderBy: { startDate: 'asc' },
    });
  }

  findAll(): Promise<ActivityWithRelations[]> {
    return this.prisma.activity.findMany({
      include: {
        organizer: {
          include: {
            organization: true,
          },
        },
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
        organizer: {
          include: {
            organization: true,
          },
        },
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
        organizer: {
          include: {
            organization: true,
          },
        },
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
        organizer: {
          include: {
            organization: true,
          },
        },
        category: true,
        activityType: true,
        location: true,
        sellables: { where: { visible: true } },
        schedules: {
          include: {
            scheduleSlots: {
              orderBy: { startDate: 'asc' },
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
        organizer: {
          include: {
            organization: true,
          },
        },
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

  async findByOrganizerWithAggregations(
    organizerId: string,
  ): Promise<ActivityWithAggregations[]> {
    const activities = await this.findByOrganizer(organizerId);
    return this.enrichWithAggregations(activities);
  }

  async findAllWithAggregations(): Promise<ActivityWithAggregations[]> {
    const activities = await this.findAll();
    return this.enrichWithAggregations(activities);
  }

  async findByIdWithAggregations(
    id: string,
  ): Promise<ActivityWithAggregations | null> {
    const activity = await this.findById(id);
    if (!activity) return null;

    const [enrichedActivity] = await this.enrichWithAggregations([activity]);
    return enrichedActivity;
  }

  async findActivityOrders(
    activityId: string,
  ): Promise<ActivityOrderWithDetails[]> {
    return this.prisma.order.findMany({
      where: {
        activityId,
        status: 'approved',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            userId: true,
          },
        },
        items: {
          include: {
            sellable: {
              select: {
                id: true,
                name: true,
                type: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // TODO: REFACTOR INTO SMALLER AND DIVIDED FUNCTIONS
  async findActivityParticipants(activityId: string) {
    const aggregates = await this.prisma.order.groupBy({
      by: ['userId'],
      where: {
        activityId,
        status: 'approved',
      },
      _count: {
        id: true,
      },
      _sum: {
        total: true,
      },
      _max: {
        createdAt: true,
      },
    });

    if (aggregates.length === 0) return [];

    const userProfileIds = aggregates.map((agg) => agg.userId);
    const profiles = await this.prisma.userProfile.findMany({
      where: {
        id: {
          in: userProfileIds,
        },
      },
      select: {
        id: true,
        name: true,
        avatar: true,
        userId: true,
      },
    });

    const authUserIds = profiles.map((profile) => profile.userId);
    const authUsers = await this.prisma.authUser.findMany({
      where: {
        id: {
          in: authUserIds,
        },
      },
      select: {
        id: true,
        email: true,
      },
    });

    const profileMap = new Map(
      profiles.map((profile) => [profile.id, profile]),
    );
    const emailMap = new Map(authUsers.map((user) => [user.id, user.email]));

    return aggregates
      .map((agg) => {
        const profile = profileMap.get(agg.userId);
        const email = profile?.userId
          ? (emailMap.get(profile.userId) ?? null)
          : null;

        return {
          id: agg.userId,
          name: profile?.name ?? null,
          avatar: profile?.avatar ?? null,
          email,
          orderCount: agg._count.id || 0,
          totalSpent: Number(agg._sum.total || 0),
          lastOrderDate: agg._max.createdAt ?? null,
        };
      })
      .sort((a, b) => b.totalSpent - a.totalSpent);
  }

  // TODO: REFACTOR INTO SMALLER AND DIVIDED FUNCTIONS
  private async enrichWithAggregations(
    activities: ActivityWithRelations[],
  ): Promise<ActivityWithAggregations[]> {
    if (activities.length === 0) return [];

    const activityIds = activities.map((a) => a.id);

    const [aggregations, approvedAggregations, participantCounts] =
      await Promise.all([
        this.prisma.order.groupBy({
          by: ['activityId'],
          where: {
            activityId: {
              in: activityIds,
            },
          },
          _count: {
            id: true,
            userId: true,
          },
          _sum: {
            total: true,
          },
        }),
        this.prisma.order.groupBy({
          by: ['activityId'],
          where: {
            activityId: {
              in: activityIds,
            },
            status: 'approved',
          },
          _count: {
            id: true,
            userId: true,
          },
          _sum: {
            total: true,
          },
        }),
        Promise.all(
          activityIds.map(async (activityId) => {
            const uniqueUsers = await this.prisma.order.findMany({
              where: {
                activityId,
                status: 'approved',
              },
              select: {
                userId: true,
              },
              distinct: ['userId'],
            });
            return {
              activityId,
              participantCount: uniqueUsers.length,
            };
          }),
        ),
      ]);

    const aggregationMap = new Map(
      aggregations.map((agg) => [agg.activityId, agg]),
    );
    const approvedAggregationMap = new Map(
      approvedAggregations.map((agg) => [agg.activityId, agg]),
    );
    const participantCountMap = new Map(
      participantCounts.map((pc) => [pc.activityId, pc.participantCount]),
    );

    const enrichedActivities = await Promise.all(
      activities.map(async (activity) => {
        const totalAgg = aggregationMap.get(activity.id);
        const approvedAgg = approvedAggregationMap.get(activity.id);
        const participantCount = participantCountMap.get(activity.id) || 0;

        const occupationPercentage =
          await this.calculateOccupationPercentage(activity);

        return {
          ...activity,
          _aggregations: {
            participantCount,
            totalRevenue: Number(approvedAgg?._sum.total || 0),
            approvedOrdersCount: approvedAgg?._count.id || 0,
            totalOrdersCount: totalAgg?._count.id || 0,
            occupationPercentage,
          },
        };
      }),
    );

    return enrichedActivities;
  }

  private async calculateOccupationPercentage(
    activity: ActivityWithRelations,
  ): Promise<number> {
    if (activity.schedules && activity.schedules.length > 0) {
      return this.calculateScheduleOccupation(activity);
    }

    return await this.calculateSellableOccupation(activity);
  }

  private calculateScheduleOccupation(activity: ActivityWithRelations): number {
    if (!activity.schedules || activity.schedules.length === 0) {
      return 0;
    }

    let totalMaxOccupancy = 0;
    let totalAvailableOccupancy = 0;

    activity.schedules.forEach((schedule) => {
      if (schedule.scheduleSlots) {
        schedule.scheduleSlots.forEach((slot) => {
          if (slot.isActive) {
            totalMaxOccupancy += slot.maxOccupancy;
            totalAvailableOccupancy += slot.availableOccupancy;
          }
        });
      }
    });

    if (totalMaxOccupancy === 0) {
      return 0;
    }

    const soldOccupancy = totalMaxOccupancy - totalAvailableOccupancy;
    return Math.round((soldOccupancy / totalMaxOccupancy) * 100 * 100) / 100;
  }

  private async calculateSellableOccupation(
    activity: ActivityWithRelations,
  ): Promise<number> {
    if (!activity.sellables || activity.sellables.length === 0) {
      return 0;
    }

    let totalCapacity = 0;
    let soldCapacity = 0;

    const accessSellableIds = activity.sellables
      .filter((sellable) => sellable.visible && sellable.type === 'access')
      .map((sellable) => sellable.id);

    if (accessSellableIds.length === 0) {
      return 0;
    }

    const soldQuantities = await this.prisma.orderItem.groupBy({
      by: ['sellableId'],
      where: {
        sellableId: {
          in: accessSellableIds,
        },
        order: {
          status: 'approved',
        },
      },
      _sum: {
        quantity: true,
      },
    });

    const soldQuantityMap = new Map(
      soldQuantities.map((sq) => [sq.sellableId, sq._sum.quantity || 0]),
    );

    activity.sellables.forEach((sellable) => {
      if (sellable.visible && sellable.type === 'access') {
        totalCapacity += sellable.quantity;
        soldCapacity += soldQuantityMap.get(sellable.id) || 0;
      }
    });

    if (totalCapacity === 0) {
      return 0;
    }

    return Math.round((soldCapacity / totalCapacity) * 100 * 100) / 100;
  }
}
