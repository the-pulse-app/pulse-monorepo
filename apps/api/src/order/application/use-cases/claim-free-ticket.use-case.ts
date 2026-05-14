import { BadRequestException, Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { v4 as uuid } from 'uuid';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { OrderRepositoryInterface } from '@/order/domain/interfaces/order.repository-interface';
import { CreateOrderResponse } from '@/order/application/types/order.types';
import { ClaimFreeTicketStatusResponseDto } from '@/order/presentation/dtos/claim-free-ticket.dto';
import { ScheduleRepositoryInterface } from '@/schedule/domain/interfaces/schedule.repository-interface';
import { ScheduleSlot } from '@/schedule/domain/entities/schedule-slot.entity';
import { OrderApprovedEmailService } from '@/order/application/services/order-approved-email.service';

@Injectable()
export class ClaimFreeTicketUseCase {
  constructor(
    private readonly sellableRepository: SellableRepositoryInterface,
    private readonly sellableDomainService: SellableDomainService,
    private readonly orderRepository: OrderRepositoryInterface,
    private readonly scheduleRepository: ScheduleRepositoryInterface,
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
    const scheduleContext = await this.loadScheduleContext(sellable.activityId);
    const usesScheduleStock = scheduleContext.futureSlots.length > 0;

    if (!usesScheduleStock && params.scheduleSlotId) {
      throw new BadRequestException('Este ticket no requiere horario');
    }

    if (usesScheduleStock && params.scheduleSlotId) {
      this.validateScheduleSlotSelection({
        scheduleContext,
        scheduleSlotId: params.scheduleSlotId,
        quantity: 1,
      });
    }

    const validation = this.sellableDomainService.validateOrderItems(
      items,
      [sellable],
      {
        skipStockForSellableIds: usesScheduleStock
          ? new Set([sellable.id])
          : undefined,
      },
    );
    if (!validation.isValid) {
      throw new BadRequestException(validation.reason);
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
    const remainingStock = await this.getRemainingStock(claimableSellable);

    if (!claimableSellable.visible) {
      return {
        hasClaimableFreeTicket: true,
        sellableId: claimableSellable.id,
        alreadyClaimed,
        remainingStock,
        reason: 'NOT_VISIBLE',
      };
    }

    if (alreadyClaimed) {
      return {
        hasClaimableFreeTicket: true,
        sellableId: claimableSellable.id,
        alreadyClaimed: true,
        remainingStock,
        reason: 'ALREADY_CLAIMED',
      };
    }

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

  private async getRemainingStock(sellable: {
    activityId: string;
    availableAmount: number;
  }) {
    const scheduleContext = await this.loadScheduleContext(sellable.activityId);

    if (scheduleContext.futureSlots.length === 0) {
      return sellable.availableAmount;
    }

    return scheduleContext.futureSlots
      .filter((slot) => slot.isActive)
      .reduce((sum, slot) => sum + slot.availableOccupancy, 0);
  }

  private async loadScheduleContext(activityId: string): Promise<{
    scheduleIds: Set<string>;
    futureSlots: ScheduleSlot[];
  }> {
    const schedules =
      await this.scheduleRepository.findByActivityId(activityId);
    const slotsBySchedule = await Promise.all(
      schedules.map((schedule) =>
        this.scheduleRepository.findSlotsByScheduleId(schedule.id),
      ),
    );
    const now = new Date();
    return {
      scheduleIds: new Set(schedules.map((schedule) => schedule.id)),
      futureSlots: slotsBySchedule
        .flat()
        .filter((slot) => slot.startDate > now),
    };
  }

  private validateScheduleSlotSelection(params: {
    scheduleContext: {
      scheduleIds: Set<string>;
      futureSlots: ScheduleSlot[];
    };
    scheduleSlotId: string;
    quantity: number;
  }) {
    const slot = params.scheduleContext.futureSlots.find(
      (candidate) => candidate.id === params.scheduleSlotId,
    );

    if (!slot || !params.scheduleContext.scheduleIds.has(slot.scheduleId)) {
      throw new BadRequestException(
        'Este cupo horario no pertenece a esta actividad',
      );
    }

    if (!slot.isActive) {
      throw new BadRequestException('Este cupo horario no está disponible');
    }

    if (slot.availableOccupancy < params.quantity) {
      throw new BadRequestException(
        `No hay cupo suficiente para el horario seleccionado. Hay ${slot.availableOccupancy} disponible(s) y pediste ${params.quantity}.`,
      );
    }
  }
}
