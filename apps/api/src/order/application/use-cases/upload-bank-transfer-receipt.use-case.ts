import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { UploadsService } from '@/uploads/uploads.service';
import { PaymentMethod, OrderStatus } from '@prisma/client';

@Injectable()
export class UploadBankTransferReceiptUseCase {
  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly uploadsService: UploadsService,
  ) {}

  async execute(params: {
    orderId: string;
    customerId: string;
    file: Express.Multer.File;
  }) {
    const order = await this.orderRepository.findById(params.orderId);

    if (!order) {
      throw new HttpException('No encontramos la orden', HttpStatus.NOT_FOUND);
    }

    if (order.userId !== params.customerId) {
      throw new BadRequestException(
        'No tenés permiso para subir un comprobante a esta orden',
      );
    }

    if (order.paymentMethod !== PaymentMethod.bank_transfer) {
      throw new BadRequestException(
        'Solo podés subir comprobantes en órdenes con transferencia bancaria',
      );
    }

    if (order.status !== OrderStatus.pending) {
      throw new BadRequestException(
        'Solo podés subir el comprobante mientras la orden esté pendiente',
      );
    }

    const receipt = await this.uploadsService.uploadPrivateReceipt({
      buffer: params.file.buffer,
      mime: params.file.mimetype,
      filename: params.file.originalname || 'receipt',
      orderId: order.id,
    });

    const updatedOrder = await this.orderRepository.update(order.id, {
      bankTransferReceiptPath: receipt.path,
      bankTransferReceiptUploadedAt: new Date(),
    });

    return {
      message: 'Comprobante subido con éxito',
      order: updatedOrder,
    };
  }
}
