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
      throw new BadRequestException(
        'Tenés que enviar `recipientUserId` o `email`',
      );
    }

    if (payload.recipientUserId && payload.email) {
      throw new BadRequestException(
        'Enviá solo `recipientUserId` o `email`, no ambos',
      );
    }

    let recipientId: string | null = payload.recipientUserId ?? null;

    if (!recipientId) {
      const email = payload.email!.trim().toLowerCase();
      const recipient = await this.profileRepository.findByEmailExact(
        email,
        UserProfileType.customer,
      );
      recipientId = recipient?.id ?? null;
    }

    if (!recipientId) {
      throw new NotFoundException('No encontramos a la persona destinataria');
    }

    if (recipientId === requesterUserId) {
      throw new BadRequestException(
        'No te podés transferir este ticket a vos mismo',
      );
    }

    const transferResult =
      await this.orderRepository.transferOrderItemOwnership({
        orderItemId: orderItemId,
        requesterUserId,
        recipientUserId: recipientId,
      });

    if (transferResult.status === 'not_found') {
      throw new NotFoundException('No encontramos el ticket');
    }

    if (transferResult.status === 'not_owner') {
      throw new BadRequestException(
        'Este ticket no pertenece a la persona que intenta transferirlo',
      );
    }

    if (transferResult.status === 'scanned') {
      throw new BadRequestException('Este ticket ya fue escaneado');
    }

    if (transferResult.status === 'update_failed') {
      throw new BadRequestException('No se pudo transferir el ticket');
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
