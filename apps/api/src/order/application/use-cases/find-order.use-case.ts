import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import {
  OrderWithItems,
  FindOrdersOptions,
  FindOrganizerOrdersFilters,
  OrganizerOrdersPaginatedResult,
} from '@/order/application/types/order.types';

@Injectable()
export class FindOrderUseCase {
  constructor(private readonly orderRepository: OrderRepositoryInterface) {}

  async execute(id: string): Promise<OrderWithItems> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return order;
  }

  async executeForOrganizer(
    orderId: string,
    organizerId: string,
  ): Promise<OrderWithItems> {
    const order = await this.orderRepository.findByIdForOrganizer(
      orderId,
      organizerId,
    );

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return order;
  }

  async executeAccessible(params: {
    orderId: string;
    organizerId?: string | null;
    isGlobalAdmin?: boolean;
  }): Promise<OrderWithItems> {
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

    return order;
  }

  async executeForAdmin(orderId: string): Promise<OrderWithItems> {
    return this.executeAccessible({ orderId, isGlobalAdmin: true });
  }

  async findAll(options?: FindOrdersOptions): Promise<OrderWithItems[]> {
    return this.orderRepository.findAll(options);
  }

  async findByOrganizerPaginated(
    filters: FindOrganizerOrdersFilters,
  ): Promise<OrganizerOrdersPaginatedResult> {
    return this.orderRepository.findByOrganizerPaginated(filters);
  }

  async findByUserId(userId: string): Promise<OrderWithItems[]> {
    return this.orderRepository.findByUserId(userId);
  }

  async findByUserIdAndActivityId(
    userId: string,
    activityId: string,
  ): Promise<OrderWithItems[]> {
    return this.orderRepository.findByUserIdAndActivityId(userId, activityId);
  }

  async findActivitiesByUserId(userId: string): Promise<OrderWithItems[]> {
    return await this.orderRepository.findActivitiesByUserId(userId);
  }

  async findUserActivities(
    userId: string,
    type?: 'upcoming' | 'past',
  ): Promise<OrderWithItems[]> {
    if (type === 'upcoming') {
      return await this.orderRepository.findUpcomingActivitiesByUserId(userId);
    } else if (type === 'past') {
      return await this.orderRepository.findPastActivitiesByUserId(userId);
    } else {
      return await this.orderRepository.findActivitiesByUserId(userId);
    }
  }
}
