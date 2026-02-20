import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { ScanOrderItemRequestDto } from '@/order/presentation/dtos/scan-order-item-request.dto';
import { ScanOrderItemSuccessResponseDto } from '@/order/presentation/dtos/scan-order-item-response.dto';

@Injectable()
export class ScanOrderItemUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(
    scanData: ScanOrderItemRequestDto,
    scannerId: string,
  ): Promise<ScanOrderItemSuccessResponseDto> {
    // Find the order and validate it exists
    const order = await this.orderRepository.findById(scanData.orderId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Validate order status
    if (order.status !== 'approved') {
      throw new BadRequestException(
        `Cannot scan order item for order with status: ${order.status}`,
      );
    }

    // Find the specific order item
    const orderItem = order.items?.find(
      (item) => item.id === scanData.orderItemId,
    );

    if (!orderItem) {
      throw new NotFoundException('Order item not found');
    }

    // Validate order item belongs to requester (OrderItem.userId)
    // Fallback to order.userId if userId is null (during migration period)
    // Note: Using 'as any' temporarily until Prisma Client is regenerated
    const orderItemOwnerId = (orderItem as any).userId ?? order.userId;
    if (orderItemOwnerId !== scanData.userId) {
      throw new BadRequestException(
        'Order item does not belong to the requesting user',
      );
    }

    // Check if order item is already scanned
    if (orderItem.scannedAt) {
      const scannedDate = new Date(orderItem.scannedAt).toLocaleString(
        'en-US',
        {
          timeZone: 'UTC',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        },
      );
      throw new BadRequestException(
        `Order item already scanned at ${scannedDate}`,
      );
    }

    // Validate scanner exists and is different from order item owner
    // Note: scannerId validation happens at controller level, but we ensure it's different
    if (scannerId === orderItemOwnerId) {
      throw new BadRequestException(
        'Scanner cannot be the same as the order item owner',
      );
    }

    if (orderItem.activityId && orderItem.activityId !== scanData.activityId) {
      throw new BadRequestException(
        'Activity ID does not match the order item',
      );
    }

    // Mark order item as scanned
    const scannedOrderItem = await this.orderRepository.markOrderItemAsScanned(
      scanData.orderItemId,
      scannerId,
    );

    return {
      success: true,
      message: 'Order item scanned successfully',
      orderItem: {
        orderId: scanData.orderId,
        orderItemId: scanData.orderItemId,
        sellableName: orderItem.sellable?.name || 'Unknown',
        scannedAt: scannedOrderItem.scannedAt!.toISOString(),
      },
    };
  }
}
