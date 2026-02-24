import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  TransferOrderItemRequestDto,
  TransferOrderItemResponseDto,
} from '@/order/presentation/dtos/transfer-order-item.dto';
import { UserProfileType } from '@prisma/client';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';

@Injectable()
export class TransferOrderItemUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly orderRepository: OrderRepositoryInterface,
  ) {}

  async execute(
    orderItemId: string,
    requesterUserId: string,
    payload: TransferOrderItemRequestDto,
  ): Promise<TransferOrderItemResponseDto> {
    if (!payload.recipientUserId && !payload.email) {
      throw new BadRequestException('recipientUserId or email is required');
    }

    if (payload.recipientUserId && payload.email) {
      throw new BadRequestException('Provide only recipientUserId or email');
    }

    let recipientId: string | null = payload.recipientUserId ?? null;

    let recipientProfile:
      | { id: string }
      | null = null;

    if (recipientId) {
      recipientProfile = await this.profileRepository.findById(recipientId);
    } else {
      const email = payload.email!.trim().toLowerCase();
      recipientProfile = await this.profileRepository.findByEmailExact(
        email,
        UserProfileType.customer,
      );
      recipientId = recipientProfile?.id ?? null;
    }

    if (!recipientId || !recipientProfile) {
      throw new NotFoundException('Recipient user not found');
    }

    if (recipientId === requesterUserId) {
      throw new BadRequestException('Cannot transfer order item to yourself');
    }

    const transferResult =
      await this.orderRepository.transferOrderItemOwnership({
        orderItemId: orderItemId,
        requesterUserId,
        recipientUserId: recipientId,
      });

    if (transferResult.status === 'not_found') {
      throw new NotFoundException('Order item not found');
    }

    if (transferResult.status === 'not_owner') {
      throw new BadRequestException(
        'Order item does not belong to the requesting user',
      );
    }

    if (transferResult.status === 'scanned') {
      throw new BadRequestException('Order item already scanned');
    }

    if (transferResult.status === 'update_failed') {
      throw new BadRequestException('Order item transfer failed');
    }

    return {
      success: true,
      orderItemId,
      fromUserId: requesterUserId,
      toUserId: recipientId,
      transferredAt: transferResult.transferredAt.toISOString(),
    };
  }
}
