import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderItemTransferLogListResponseDto } from '@/order/presentation/dtos/order-item-transfer-log.dto';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class FindOrderItemTransfersUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(
    orderItemId: string,
  ): Promise<OrderItemTransferLogListResponseDto> {
    const orderItem = await this.orderRepository.findOrderItemById(orderItemId);

    if (!orderItem) {
      throw new NotFoundException('No encontramos el ticket');
    }

    const transfers =
      await this.orderRepository.findOrderItemTransferLogs(orderItemId);

    return {
      transfers: transfers.map((transfer) => ({
        id: transfer.id,
        orderItemId: orderItemId,
        fromUserId: transfer.fromUserId,
        toUserId: transfer.toUserId,
        transferredAt: transfer.createdAt.toISOString(),
      })),
      total: transfers.length,
    };
  }
}
