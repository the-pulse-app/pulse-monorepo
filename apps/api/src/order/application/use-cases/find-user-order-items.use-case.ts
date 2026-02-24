import { Injectable } from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class FindUserOrderItemsUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(userId: string) {
    return this.orderRepository.findOrderItemsByUserId(userId);
  }
}
