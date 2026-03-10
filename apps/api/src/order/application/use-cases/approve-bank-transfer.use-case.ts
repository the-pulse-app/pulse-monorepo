import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { OrderDomainService } from '@/order/domain/services/order.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class ApproveBankTransferUseCase {
  constructor(
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly orderDomainService: OrderDomainService,
  ) {}

  async execute(params: {
    orderId: string;
    organizerId?: string | null;
    isGlobalAdmin?: boolean;
  }) {
    const order = await this.findAccessibleOrder(params);

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    const validation =
      this.orderDomainService.validateBankTransferApproval(order);
    if (!validation.canUpdate) {
      throw new BadRequestException(validation.reason);
    }

    return this.orderRepository.update(order.id, {
      status: 'approved',
      bankTransferApprovedAt: new Date(),
    });
  }

  private findAccessibleOrder(params: {
    orderId: string;
    organizerId?: string | null;
    isGlobalAdmin?: boolean;
  }) {
    if (params.isGlobalAdmin) {
      return this.orderRepository.findByIdForAdmin(params.orderId);
    }

    if (!params.organizerId) {
      return Promise.resolve(null);
    }

    return this.orderRepository.findByIdForOrganizer(
      params.orderId,
      params.organizerId,
    );
  }
}
