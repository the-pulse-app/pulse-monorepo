import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { UploadsService } from '@/uploads/uploads.service';
import { PaymentMethod } from '@prisma/client';

@Injectable()
export class GetBankTransferReceiptUrlUseCase {
  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly uploadsService: UploadsService,
  ) {}

  async executeForCustomer(orderId: string, customerId: string) {
    const order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    if (order.userId !== customerId) {
      throw new BadRequestException('Access denied');
    }

    return this.createSignedUrl(order);
  }

  async executeForOrganizer(orderId: string, organizerId: string) {
    const order = await this.orderRepository.findByIdForOrganizer(
      orderId,
      organizerId,
    );

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return this.createSignedUrl(order);
  }

  async executeAccessible(params: {
    orderId: string;
    organizerId?: string | null;
    isGlobalAdmin?: boolean;
  }) {
    const order = params.isGlobalAdmin
      ? await this.orderRepository.findByIdForAdmin(params.orderId)
      : params.organizerId
        ? await this.orderRepository.findByIdForOrganizer(
            params.orderId,
            params.organizerId,
          )
        : null;

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return this.createSignedUrl(order);
  }

  async executeForAdmin(orderId: string) {
    return this.executeAccessible({ orderId, isGlobalAdmin: true });
  }

  private async createSignedUrl(order: {
    paymentMethod: PaymentMethod;
    bankTransferReceiptPath: string | null;
  }) {
    if (order.paymentMethod !== PaymentMethod.bank_transfer) {
      throw new BadRequestException(
        'Receipt URL is only available for bank transfer orders',
      );
    }

    if (!order.bankTransferReceiptPath) {
      throw new BadRequestException('No receipt uploaded for this order');
    }

    return this.uploadsService.createPrivateSignedUrl(
      order.bankTransferReceiptPath,
    );
  }
}
