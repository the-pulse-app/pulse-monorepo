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
    activityId: string,
    scanData: ScanTicketRequestDto,
    scannerId: string,
  ): Promise<ScanTicketSuccessResponseDto> {
    // Validate that QR activity ID matches route activity ID
    if (scanData.activityId !== activityId) {
      throw new BadRequestException('QR code does not belong to this activity');
    }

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
    const orderItem = order.items?.find((item) => item.id === scanData.itemId);
    if (!orderItem) {
      throw new NotFoundException('Order item not found');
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

    // Mark ticket as scanned
    const scannedOrderItem = await this.orderRepository.markTicketAsScanned(
      scanData.itemId,
      scannerId,
    );

    console.log('🎫 Ticket scanned successfully:', {
      orderId: scanData.orderId,
      itemId: scanData.itemId,
      sellableName: orderItem.sellable?.name,
      scannedBy: scannerId,
      scannedAt: scannedOrderItem.scannedAt,
    });

    return {
      success: true,
      message: 'Ticket scanned successfully',
      ticket: {
        orderId: scanData.orderId,
        itemId: scanData.itemId,
        sellableName: orderItem.sellable?.name || 'Unknown',
        scannedAt: scannedOrderItem.scannedAt!.toISOString(),
      },
    };
  }
}
