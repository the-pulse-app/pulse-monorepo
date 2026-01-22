import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { ScanTicketRequestDto } from '@/order/presentation/dtos/scan-ticket-request.dto';
import { ScanTicketSuccessResponseDto } from '@/order/presentation/dtos/scan-ticket-response.dto';

@Injectable()
export class ScanTicketUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(
    scanData: ScanTicketRequestDto,
    scannerId: string,
  ): Promise<ScanTicketSuccessResponseDto> {
    // Find the order and validate it exists
    const order = await this.orderRepository.findById(scanData.orderId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Validate order status
    if (order.status !== 'approved') {
      throw new BadRequestException(
        `Cannot scan ticket for order with status: ${order.status}`,
      );
    }

    // Find the specific order item
    const orderItem = order.items?.find(
      (item) => item.id === scanData.orderItemId,
    );

    if (!orderItem) {
      throw new NotFoundException('Ticket not found');
    }

    // Validate ticket belongs to requester (OrderItem.userId)
    // Fallback to order.userId if userId is null (during migration period)
    // Note: Using 'as any' temporarily until Prisma Client is regenerated
    const ticketOwnerId = (orderItem as any).userId ?? order.userId;
    if (ticketOwnerId !== scanData.userId) {
      throw new BadRequestException(
        'Ticket does not belong to the requesting user',
      );
    }

    // Check if ticket is already scanned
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
      throw new BadRequestException(`Ticket already scanned at ${scannedDate}`);
    }

    // Validate scanner exists and is different from ticket owner
    // Note: scannerId validation happens at controller level, but we ensure it's different
    if (scannerId === ticketOwnerId) {
      throw new BadRequestException(
        'Scanner cannot be the same as the ticket owner',
      );
    }

    if (orderItem.activityId && orderItem.activityId !== scanData.activityId) {
      throw new BadRequestException('Activity ID does not match the ticket');
    }

    // Mark ticket as scanned
    const scannedOrderItem = await this.orderRepository.markTicketAsScanned(
      scanData.orderItemId,
      scannerId,
    );

    return {
      success: true,
      message: 'Ticket scanned successfully',
      ticket: {
        orderId: scanData.orderId,
        orderItemId: scanData.orderItemId,
        sellableName: orderItem.sellable?.name || 'Unknown',
        scannedAt: scannedOrderItem.scannedAt!.toISOString(),
      },
    };
  }
}
