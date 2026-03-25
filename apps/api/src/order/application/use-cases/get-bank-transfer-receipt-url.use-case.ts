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
      throw new HttpException('No encontramos la orden', HttpStatus.NOT_FOUND);
    }

    if (order.userId !== customerId) {
      throw new BadRequestException(
        'No tenés permiso para acceder a este comprobante',
      );
    }

    return this.createSignedUrl(order);
  }

  async executeForOrganizer(orderId: string, organizerId: string) {
    const order = await this.orderRepository.findByIdForOrganizer(
      orderId,
      organizerId,
    );

    if (!order) {
      throw new HttpException('No encontramos la orden', HttpStatus.NOT_FOUND);
    }

    return this.createSignedUrl(order);
  }

  private async createSignedUrl(order: {
    paymentMethod: PaymentMethod;
    bankTransferReceiptPath: string | null;
  }) {
    if (order.paymentMethod !== PaymentMethod.bank_transfer) {
      throw new BadRequestException(
        'La URL del comprobante solo está disponible para órdenes con transferencia bancaria',
      );
    }

    if (!order.bankTransferReceiptPath) {
      throw new BadRequestException(
        'Esta orden todavía no tiene comprobante cargado',
      );
    }

    return this.uploadsService.createPrivateSignedUrl(
      order.bankTransferReceiptPath,
    );
  }
}
