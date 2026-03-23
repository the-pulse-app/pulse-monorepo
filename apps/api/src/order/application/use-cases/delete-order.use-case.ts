import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class DeleteOrderUseCase {
  constructor(
    private readonly orderDomainService: OrderDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
  ) {}

  async execute(id: string): Promise<void> {
    // Find existing order
    const existingOrder = await this.orderRepository.findById(id);

    if (!existingOrder) {
      throw new HttpException('No encontramos la orden', HttpStatus.NOT_FOUND);
    }

    // Validate order deletion using domain service
    const { canDelete, reason } =
      this.orderDomainService.validateOrderDeletion(existingOrder);

    if (!canDelete) {
      throw new HttpException(
        reason || 'No se pudo eliminar la orden',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Delete order
    await this.orderRepository.delete(id);
  }
}
