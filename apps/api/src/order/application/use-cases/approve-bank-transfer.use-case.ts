import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { OrderStatus, PaymentMethod } from '@prisma/client';
import { OrderApprovedEmailService } from '@/order/application/services/order-approved-email.service';

@Injectable()
export class ApproveBankTransferUseCase {
  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly orderApprovedEmailService: OrderApprovedEmailService,
  ) {}

  async execute(orderId: string, organizerId: string) {
    const order = await this.orderRepository.findByIdForOrganizer(
      orderId,
      organizerId,
    );

    if (!order) {
      throw new HttpException('No encontramos la orden', HttpStatus.NOT_FOUND);
    }

    if (order.paymentMethod !== PaymentMethod.bank_transfer) {
      throw new BadRequestException(
        'Desde este flujo solo podés aprobar órdenes con transferencia bancaria',
      );
    }

    if (order.status === OrderStatus.approved) {
      throw new BadRequestException(
        'Esta transferencia bancaria ya está aprobada',
      );
    }

    if (order.status !== OrderStatus.pending) {
      throw new BadRequestException(
        'Solo podés aprobar transferencias bancarias que estén pendientes',
      );
    }

    if (!order.bankTransferReceiptPath) {
      throw new BadRequestException(
        'Antes de aprobar la orden tenés que cargar un comprobante',
      );
    }

    const updatedOrder = await this.orderRepository.update(order.id, {
      status: OrderStatus.approved,
      bankTransferApprovedAt: new Date(),
    });

    await this.orderApprovedEmailService.sendApprovedOrderEmails(
      updatedOrder.id,
    );

    return updatedOrder;
  }
}
