import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  ActivityRepositoryInterface,
  ActivityWithRelations,
} from '@/activity/domain/interfaces/activity.repository-interface';

export interface ActivityWithAggregations extends ActivityWithRelations {
  _aggregations: {
    participantCount: number;
    totalRevenue: number;
    approvedOrdersCount: number;
    totalOrdersCount: number;
    occupationPercentage: number;
  };
}

@Injectable()
export class FindActivityAdminUseCase {
  constructor(
    private readonly activityRepository: ActivityRepositoryInterface,
    private readonly prisma: PrismaService,
  ) {}

  async findByOrganizerWithAggregations(
    organizerId: string,
  ): Promise<ActivityWithAggregations[]> {
    const activities =
      await this.activityRepository.findByOrganizer(organizerId);
    return this.enrichWithAggregations(activities);
  }

  async findAllWithAggregations(): Promise<ActivityWithAggregations[]> {
    const activities = await this.activityRepository.findAll();
    return this.enrichWithAggregations(activities);
  }

  async findByIdWithAggregations(
    id: string,
  ): Promise<ActivityWithAggregations | null> {
    const activity = await this.activityRepository.findById(id);
    if (!activity) return null;

    const [enrichedActivity] = await this.enrichWithAggregations([activity]);
    return enrichedActivity;
  }

  async findActivityOrders(activityId: string) {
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

  private async enrichWithAggregations(
    activities: ActivityWithRelations[],
  ): Promise<ActivityWithAggregations[]> {
    if (activities.length === 0) return [];

    const activityIds = activities.map((a) => a.id);

    // Get aggregated data for all activities in one query
    const aggregations = await this.prisma.order.groupBy({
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
    });

    // Get approved orders aggregations
    const approvedAggregations = await this.prisma.order.groupBy({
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
    });
    console.dir(approvedAggregations, { depth: null });

    // Get unique participant counts for approved orders
    const participantCounts = await Promise.all(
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
    );

    // Create lookup maps
    const aggregationMap = new Map(
      aggregations.map((agg) => [agg.activityId, agg]),
    );
    const approvedAggregationMap = new Map(
      approvedAggregations.map((agg) => [agg.activityId, agg]),
    );
    const participantCountMap = new Map(
      participantCounts.map((pc) => [pc.activityId, pc.participantCount]),
    );

    // Calculate occupation percentages for all activities
    const enrichedActivities = await Promise.all(
      activities.map(async (activity) => {
        const totalAgg = aggregationMap.get(activity.id);
        const approvedAgg = approvedAggregationMap.get(activity.id);
        const participantCount = participantCountMap.get(activity.id) || 0;

        // Calculate occupation percentage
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
    // Check if activity uses schedules
    if (activity.schedules && activity.schedules.length > 0) {
      return this.calculateScheduleOccupation(activity);
    }

    // Otherwise, calculate based on sellables
    return await this.calculateSellableOccupation(activity);
  }

  private calculateScheduleOccupation(activity: ActivityWithRelations): number {
    if (!activity.schedules || activity.schedules.length === 0) {
      return 0;
    }

    let totalMaxOccupancy = 0;
    let totalAvailableOccupancy = 0;

    // Sum up all schedule slots occupancy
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
    return Math.round((soldOccupancy / totalMaxOccupancy) * 100 * 100) / 100; // Round to 2 decimals
  }

  private async calculateSellableOccupation(
    activity: ActivityWithRelations,
  ): Promise<number> {
    if (!activity.sellables || activity.sellables.length === 0) {
      return 0;
    }

    let totalCapacity = 0;
    let soldCapacity = 0;

    // Get all sellable IDs for this activity
    const accessSellableIds = activity.sellables
      .filter((sellable) => sellable.visible && sellable.type === 'access')
      .map((sellable) => sellable.id);

    if (accessSellableIds.length === 0) {
      return 0;
    }

    // Query sold quantities from approved orders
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

    // Calculate total capacity and sold capacity
    activity.sellables.forEach((sellable) => {
      if (sellable.visible && sellable.type === 'access') {
        totalCapacity += sellable.quantity;
        soldCapacity += soldQuantityMap.get(sellable.id) || 0;
      }
    });

    if (totalCapacity === 0) {
      return 0;
    }

    return Math.round((soldCapacity / totalCapacity) * 100 * 100) / 100; // Round to 2 decimals
  }
}
