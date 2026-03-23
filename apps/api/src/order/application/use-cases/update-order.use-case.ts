import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { UpdateOrderRequestDto } from '@/order/presentation/dtos/update-order.dto';
import { UpdateOrderResponse } from '@/order/application/types/order.types';

@Injectable()
export class UpdateOrderUseCase {
  constructor(
    private readonly orderDomainService: OrderDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
  ) {}

  async execute(
    id: string,
    updateOrderDto: UpdateOrderRequestDto,
  ): Promise<UpdateOrderResponse> {
    // Find existing order
    const existingOrder = await this.orderRepository.findById(id);

    if (!existingOrder) {
      throw new HttpException('No encontramos la orden', HttpStatus.NOT_FOUND);
    }

    // Validate order update using domain service
    const { canUpdate, reason } = this.orderDomainService.validateOrderUpdate(
      existingOrder,
      updateOrderDto,
    );

    if (!canUpdate) {
      throw new HttpException(
        reason || 'No se pudo actualizar la orden',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Update order
    const updatedOrder = await this.orderRepository.update(id, updateOrderDto);

    return {
      message: 'Orden actualizada con éxito',
      order: updatedOrder,
    };
  }
}
