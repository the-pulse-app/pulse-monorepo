import { Injectable } from '@nestjs/common';
import { AssignOrderItemScheduleValidator } from '@/order/application/services/assign-order-item-schedule.validator';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class AssignOrderItemScheduleUseCase {
  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly validator: AssignOrderItemScheduleValidator,
  ) {}

  async execute(params: {
    orderItemId: string;
    requesterUserId: string;
    scheduleSlotId: string;
  }) {
    const context =
      await this.orderRepository.findOrderItemScheduleAssignmentContext({
        orderItemId: params.orderItemId,
        scheduleSlotId: params.scheduleSlotId,
      });

    this.validator.assertContextIsAssignable(context, params.requesterUserId);

    const result = await this.orderRepository.assignScheduleSlotToOrderItem({
      orderItemId: params.orderItemId,
      scheduleSlotId: params.scheduleSlotId,
      activityId: context.orderItem.activityId,
      quantity: context.orderItem.quantity,
    });

    this.validator.assertPersistenceResult(result);

    return result.item;
  }
}
