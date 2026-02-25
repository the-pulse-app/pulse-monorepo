import { Injectable } from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class FindUserActivityOrderItemsUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(userId: string, activityId: string) {
    return this.orderRepository.findOrderItemsByUserIdAndActivityId(
      userId,
      activityId,
    );
  }
}
