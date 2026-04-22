import { BadRequestException, Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { v4 as uuid } from 'uuid';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { CreateOrderResponse } from '@/order/application/types/order.types';
import { ClaimFreeTicketStatusResponseDto } from '@/order/presentation/dtos/claim-free-ticket.dto';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleDomainService } from '@/schedule/domain/services/schedule.domain-service';
import { OrderApprovedEmailService } from '@/order/application/services/order-approved-email.service';

@Injectable()
export class ClaimFreeTicketUseCase {
  constructor(
    private readonly sellableRepository: SellableRepositoryInterface,
    private readonly sellableDomainService: SellableDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly scheduleRepository: ScheduleRepositoryInterface,
    private readonly scheduleDomainService: ScheduleDomainService,
    private readonly orderApprovedEmailService: OrderApprovedEmailService,
  ) {}

  async execute(params: {
    userId: string;
    sellableId: string;
    scheduleSlotId?: string;
  }): Promise<CreateOrderResponse> {
    const sellable = await this.sellableRepository.findById(params.sellableId);
    if (!sellable) {
      throw new BadRequestException('No encontramos el ítem');
    }

    if (!sellable.isClaimableFree) {
      throw new BadRequestException(
        'Este ítem no es un ticket gratuito para reclamar',
      );
    }

    if (!sellable.visible) {
      throw new BadRequestException('Este ticket gratuito no está visible');
    }

    const alreadyClaimed =
      await this.orderRepository.hasApprovedClaimableFreeOrderByUserAndActivity(
        params.userId,
        sellable.activityId,
      );

    if (alreadyClaimed) {
      throw new BadRequestException(
        'Ya reclamaste un ticket gratuito para este evento',
      );
    }

    const items = [
      {
        sellableId: sellable.id,
        quantity: 1,
        ...(params.scheduleSlotId
          ? { scheduleSlotId: params.scheduleSlotId }
          : {}),
      },
    ];

    if (sellable.linkedToSchedules && !params.scheduleSlotId) {
      throw new BadRequestException(
        'Tenés que elegir un horario para reclamar este ticket',
      );
    }

    const validation = this.sellableDomainService.validateOrderItems(items, [
      sellable,
    ]);
    if (!validation.isValid) {
      throw new BadRequestException(validation.reason);
    }

    if (params.scheduleSlotId) {
      const slots = await this.scheduleRepository.findScheduleSlotsByIds([
        params.scheduleSlotId,
      ]);
      const scheduleSlot = slots[0];
      const schedule = await this.scheduleRepository.findById(
        scheduleSlot?.scheduleId ?? '',
      );
      const slotOwnershipValidation =
        this.scheduleDomainService.validateScheduleSlotOwnership({
          scheduleSlot,
          sellableActivityId: sellable.activityId,
          scheduleActivityId: schedule?.activityId,
          linkedToSchedules: sellable.linkedToSchedules,
        });

      if (!slotOwnershipValidation.isValid) {
        throw new BadRequestException(slotOwnershipValidation.reason);
      }

      const slotValidation = this.scheduleDomainService.validateOrderItems(
        items,
        slots,
      );
      if (!slotValidation.isValid) {
        throw new BadRequestException(slotValidation.reason);
      }
    }

    const order = await this.orderRepository.saveWithItems({
      order: {
        userId: params.userId,
        activityId: sellable.activityId,
        subtotal: 0,
        service: 0,
        total: 0,
        externalReference: uuid(),
        status: OrderStatus.approved,
      },
      items,
    });

    await this.orderApprovedEmailService.sendApprovedOrderEmails(order.id);

    return {
      message: 'Ticket gratuito reclamado con éxito',
      order,
    };
  }

  async getStatus(params: {
    userId: string;
    activityId: string;
  }): Promise<ClaimFreeTicketStatusResponseDto> {
    const claimableSellable =
      await this.sellableRepository.findClaimableFreeByActivityId(
        params.activityId,
      );

    if (!claimableSellable) {
      return {
        hasClaimableFreeTicket: false,
        alreadyClaimed: false,
        reason: 'NO_TICKET',
      };
    }

    const alreadyClaimed =
      await this.orderRepository.hasApprovedClaimableFreeOrderByUserAndActivity(
        params.userId,
        params.activityId,
      );

    if (!claimableSellable.visible) {
      return {
        hasClaimableFreeTicket: true,
        sellableId: claimableSellable.id,
        alreadyClaimed,
        remainingStock: claimableSellable.availableAmount,
        reason: 'NOT_VISIBLE',
      };
    }

    if (alreadyClaimed) {
      return {
        hasClaimableFreeTicket: true,
        sellableId: claimableSellable.id,
        alreadyClaimed: true,
        remainingStock: claimableSellable.availableAmount,
        reason: 'ALREADY_CLAIMED',
      };
    }

    if (!claimableSellable.linkedToSchedules) {
      if (claimableSellable.availableAmount <= 0) {
        return {
          hasClaimableFreeTicket: true,
          sellableId: claimableSellable.id,
          alreadyClaimed: false,
          remainingStock: 0,
          reason: 'SOLD_OUT',
        };
      }

      return {
        hasClaimableFreeTicket: true,
        sellableId: claimableSellable.id,
        alreadyClaimed: false,
        remainingStock: claimableSellable.availableAmount,
      };
    }

    if (!claimableSellable.scheduleId) {
      return {
        hasClaimableFreeTicket: true,
        sellableId: claimableSellable.id,
        alreadyClaimed: false,
      };
    }

    const slots = await this.scheduleRepository.findSlotsByScheduleId(
      claimableSellable.scheduleId,
    );
    const remainingStock = slots
      .filter((slot) => slot.isActive)
      .reduce((sum, slot) => sum + slot.availableOccupancy, 0);

    if (remainingStock <= 0) {
      return {
        hasClaimableFreeTicket: true,
        sellableId: claimableSellable.id,
        alreadyClaimed: false,
        remainingStock,
        reason: 'SOLD_OUT',
      };
    }

    return {
      hasClaimableFreeTicket: true,
      sellableId: claimableSellable.id,
      alreadyClaimed: false,
      remainingStock,
    };
  }
}
