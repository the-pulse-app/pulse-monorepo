import { Injectable, BadRequestException } from '@nestjs/common';
import { get } from 'lodash';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { CreateOrderRequestDto } from '@/order/presentation/dtos/create-order.dto';
import { CreateOrderResponse } from '@/order/application/types/order.types';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    private readonly orderDomainService: OrderDomainService,
    private readonly sellableDomainService: SellableDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly sellableRepository: SellableRepositoryInterface,
  ) {}

  async execute(
    createOrderDto: CreateOrderRequestDto & { userId: string },
  ): Promise<CreateOrderResponse> {
    const { userId, subtotal, service, total, ambassadorId, items } =
      createOrderDto;

    // Fetch sellables for validation
    const sellableIds = items.map((item) => item.sellableId);
    const sellables = await this.sellableRepository.findByIds(sellableIds);

    // Validate sellable items availability and constraints
    const { isValid, reason } = this.sellableDomainService.validateOrderItems(
      items,
      sellables,
    );

    if (!isValid) {
      throw new BadRequestException(reason);
    }

    // Verify the provided totals match the calculated totals for validation
    const calculation = this.orderDomainService.calculateOrderFromItems(
      items,
      sellables,
    );

    // Validate that frontend calculations match backend calculations
    if (
      Math.abs(calculation.subtotal - subtotal) > 1 ||
      Math.abs(calculation.total - total) > 1
    ) {
      throw new BadRequestException(
        'Order totals do not match expected calculations',
      );
    }

    const activityId = get(sellables, '0.activityId', '');

    const orderData = {
      userId,
      activityId,
      subtotal,
      service,
      total,
      ambassadorId,
    };

    // Validate basic order data
    const { canCreate, reason: orderReason } =
      this.orderDomainService.validateOrderCreation(orderData);

    if (!canCreate) {
      throw new BadRequestException(orderReason || 'Order cannot be created');
    }

    // Save order with items (includes atomic stock updates)
    try {
      const savedOrder = await this.orderRepository.saveWithItems(
        orderData,
        items,
      );

      return {
        message: 'Order created successfully',
        order: savedOrder,
      };
    } catch (error) {
      // Handle stock-related errors specifically
      if (error instanceof Error) {
        if (error.message.includes('Insufficient stock')) {
          throw new BadRequestException(error.message);
        }
        if (error.message.includes('not found')) {
          throw new BadRequestException(error.message);
        }
        // Handle optimistic locking conflicts (concurrent updates)
        if (error.message.includes('Record to update not found')) {
          throw new BadRequestException(
            'Stock levels changed during order processing. Please try again.',
          );
        }
      }

      // Re-throw other errors
      throw error;
    }
  }
}
