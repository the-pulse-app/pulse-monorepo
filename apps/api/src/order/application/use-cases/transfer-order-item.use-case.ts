import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { TransferTicketRequestDto, TransferTicketResponseDto } from '@/order/presentation/dtos/transfer-ticket.dto';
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
    ticketId: string,
    requesterUserId: string,
    payload: TransferTicketRequestDto,
  ): Promise<TransferTicketResponseDto> {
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
      throw new BadRequestException('Cannot transfer ticket to yourself');
    }

    const transferResult = await this.orderRepository.transferOrderItemOwnership(
      {
        orderItemId: ticketId,
        requesterUserId,
        recipientUserId: recipientId,
      },
    );

    if (transferResult.status === 'not_found') {
      throw new NotFoundException('Ticket not found');
    }

    if (transferResult.status === 'not_owner') {
      throw new BadRequestException(
        'Ticket does not belong to the requesting user',
      );
    }

    if (transferResult.status === 'scanned') {
      throw new BadRequestException('Ticket already scanned');
    }

    if (transferResult.status === 'update_failed') {
      throw new BadRequestException('Ticket transfer failed');
    }

    return {
      success: true,
      ticketId,
      fromUserId: requesterUserId,
      toUserId: recipientId,
      transferredAt: transferResult.transferredAt.toISOString(),
    };
  }
}
