import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ActivityDomainService } from '@/activity/domain/services/activity.domain-service';
import { ActivityRepositoryInterface } from '@/activity/domain/interfaces/activity.repository-interface';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { DeleteActivityResponse } from '@/activity/application/types/activity.types';

@Injectable()
export class DeleteActivityUseCase {
  constructor(
    private readonly activityDomainService: ActivityDomainService,
    private readonly activityRepository: ActivityRepositoryInterface,
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly sellableRepository: SellableRepositoryInterface,
  ) {}

  async execute(id: string): Promise<DeleteActivityResponse> {
    // Check if activity exists
    const existingActivity = await this.activityRepository.findById(id);

    const [aggregations] =
      await this.orderRepository.getAggregationsForActivities([id]);
    const hasSoldOrders = (aggregations?.approvedOrdersCount || 0) > 0;

    // Validate activity deletion using domain service
    const { canCreate: canDelete, reason } =
      this.activityDomainService.validateActivityDeletion(
        existingActivity,
        hasSoldOrders,
      );

    if (!canDelete) {
      throw new HttpException(
        reason || 'Activity cannot be deleted',
        HttpStatus.BAD_REQUEST,
      );
    }

    const sellables = await this.sellableRepository.findByActivityId(id);
    await Promise.all(
      sellables.map((sellable) => this.sellableRepository.delete(sellable.id)),
    );

    const schedules = await this.scheduleRepository.findByActivityId(id);
    await Promise.all(
      schedules.map(async (schedule) => {
        await this.scheduleRepository.deleteSlotsByScheduleId(schedule.id);
        await this.scheduleRepository.delete(schedule.id);
      }),
    );

    // Delete activity
    await this.activityRepository.delete(id);

    return {
      message: 'Activity deleted successfully',
    };
  }
}
