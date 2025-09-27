import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { CreateOrderRequestDto } from '@/order/presentation/dtos/create-order.dto';
import { CreateOrderResponse } from '@/order/application/types/order.types';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    private readonly orderDomainService: OrderDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
  ) {}

  async execute(
    createOrderDto: CreateOrderRequestDto,
  ): Promise<CreateOrderResponse> {
    const { userId, amount, service, total, date, ambassadorId } =
      createOrderDto;

    const orderData = {
      userId,
      amount,
      service: service || '',
      total,
      date: date || new Date(),
      ambassadorId,
    };

    // Validate order creation using domain service
    const { canCreate, reason } =
      this.orderDomainService.validateOrderCreation(orderData);

    if (!canCreate) {
      throw new HttpException(
        reason || 'Order cannot be created',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Save order
    const savedOrder = await this.orderRepository.save(orderData);

    return {
      message: 'Order created successfully',
      order: savedOrder,
    };
  }
}
