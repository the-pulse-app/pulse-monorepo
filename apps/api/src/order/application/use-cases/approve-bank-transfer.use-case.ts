import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { OrderStatus, PaymentMethod } from '@prisma/client';

@Injectable()
export class ApproveBankTransferUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(orderId: string, organizerId: string) {
    const order = await this.orderRepository.findByIdForOrganizer(
      orderId,
      organizerId,
    );

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    if (order.paymentMethod !== PaymentMethod.bank_transfer) {
      throw new BadRequestException(
        'Only bank transfer orders can be approved from this flow',
      );
    }

    if (order.status === OrderStatus.approved) {
      throw new BadRequestException('This bank transfer is already approved');
    }

    if (order.status !== OrderStatus.pending) {
      throw new BadRequestException(
        'Only pending bank transfer orders can be approved',
      );
    }

    if (!order.bankTransferReceiptPath) {
      throw new BadRequestException(
        'A receipt is required before approving the order',
      );
    }

    return this.orderRepository.update(order.id, {
      status: OrderStatus.approved,
      bankTransferApprovedAt: new Date(),
    });
  }
}
