import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderItemTransferLogListResponseDto } from '@/order/presentation/dtos/order-item-transfer-log.dto';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class FindOrderItemTransfersUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(ticketId: string): Promise<OrderItemTransferLogListResponseDto> {
    const ticket = await this.orderRepository.findOrderItemById(ticketId);

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const transfers = await this.orderRepository.findOrderItemTransferLogs(
      ticketId,
    );

    return {
      transfers: transfers.map((transfer) => ({
        id: transfer.id,
        orderItemId: ticketId,
        fromUserId: transfer.fromUserId,
        toUserId: transfer.toUserId,
        transferredAt: transfer.createdAt.toISOString(),
      })),
      total: transfers.length,
    };
  }
}
