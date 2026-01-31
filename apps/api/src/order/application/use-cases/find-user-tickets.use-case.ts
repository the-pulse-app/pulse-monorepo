import { Injectable } from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class FindUserTicketsUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(userId: string) {
    return this.orderRepository.findTicketsByUserId(userId);
  }
}
