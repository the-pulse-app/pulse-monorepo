import { Injectable } from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class FindUserTransferredTicketsUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(userId: string) {
    return this.orderRepository.findTransferredTicketsByUserId(userId);
  }
}
