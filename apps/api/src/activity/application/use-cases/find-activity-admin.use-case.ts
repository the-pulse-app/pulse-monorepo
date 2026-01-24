import { Injectable } from '@nestjs/common';
import {
  ActivityRepositoryInterface,
  ActivityWithAggregations,
  ActivityWithRelations,
} from '@/activity/domain/interfaces/activity.repository-interface';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class FindActivityAdminUseCase {
  constructor(
    private readonly activityRepository: ActivityRepositoryInterface,
    private readonly orderRepository: OrderRepositoryInterface,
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
    return this.orderRepository.findApprovedOrdersByActivityId(activityId);
  }

  async findActivityParticipants(activityId: string) {
    return this.orderRepository.findActivityParticipants(activityId);
  }

  private async enrichWithAggregations(
    activities: ActivityWithRelations[],
  ): Promise<ActivityWithAggregations[]> {
    if (activities.length === 0) return [];

    const activityIds = activities.map((activity) => activity.id);
    const aggregations =
      await this.orderRepository.getAggregationsForActivities(activityIds);
    const aggregationMap = new Map(
      aggregations.map((agg) => [agg.activityId, agg]),
    );

    const accessSellableIds = activities.flatMap((activity) =>
      activity.sellables
        .filter((sellable) => sellable.visible && sellable.type === 'access')
        .map((sellable) => sellable.id),
    );
    const soldQuantities =
      await this.orderRepository.getSoldQuantitiesBySellableIds(
        accessSellableIds,
      );
    const soldQuantityMap = new Map(
      soldQuantities.map((sq) => [sq.sellableId, sq.soldQuantity]),
    );

    return activities.map((activity) => {
      const totals = aggregationMap.get(activity.id);
      const occupationPercentage = this.calculateOccupationPercentage(
        activity,
        soldQuantityMap,
      );

      return {
        ...activity,
        _aggregations: {
          participantCount: totals?.participantCount || 0,
          totalRevenue: totals?.totalRevenue || 0,
          approvedOrdersCount: totals?.approvedOrdersCount || 0,
          totalOrdersCount: totals?.totalOrdersCount || 0,
          occupationPercentage,
        },
      };
    });
  }

  private calculateOccupationPercentage(
    activity: ActivityWithRelations,
    soldQuantityMap: Map<string, number>,
  ): number {
    if (activity.schedules && activity.schedules.length > 0) {
      return this.calculateScheduleOccupation(activity);
    }

    return this.calculateSellableOccupation(activity, soldQuantityMap);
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

  private calculateSellableOccupation(
    activity: ActivityWithRelations,
    soldQuantityMap: Map<string, number>,
  ): number {
    if (!activity.sellables || activity.sellables.length === 0) {
      return 0;
    }

    let totalCapacity = 0;
    let soldCapacity = 0;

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
