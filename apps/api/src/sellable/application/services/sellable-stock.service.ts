import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, SellableType } from '@prisma/client';
import { OrderItemDto } from '@/order/presentation/dtos/create-order.dto';

export interface StockUpdateResult {
  sellableId: string;
  quantity: number;
  unitPrice: number;
}

@Injectable()
export class SellableStockService {
  async reserveStock(
    items: OrderItemDto[],
    tx: Prisma.TransactionClient,
  ): Promise<StockUpdateResult[]> {
    if (items.length === 0) {
      return [];
    }

    const now = new Date();
    const sellableIds = [...new Set(items.map((item) => item.sellableId))];
    const sellables = await tx.sellable.findMany({
      where: {
        id: {
          in: sellableIds,
        },
      },
      select: {
        id: true,
        price: true,
        availableAmount: true,
        name: true,
        type: true,
        activityId: true,
        step: true,
      },
    });
    const sellablesById = new Map(
      sellables.map((sellable) => [sellable.id, sellable]),
    );

    for (const sellableId of sellableIds) {
      if (!sellablesById.has(sellableId)) {
        throw new BadRequestException(
          `No encontramos el ítem con ID ${sellableId}`,
        );
      }
    }

    const activityIds = [
      ...new Set(sellables.map((sellable) => sellable.activityId)),
    ];
    const futureScheduleSlots = await tx.scheduleSlot.findMany({
      where: {
        startDate: { gt: now },
        schedule: {
          activityId: {
            in: activityIds,
          },
        },
      },
      select: {
        schedule: {
          select: {
            activityId: true,
          },
        },
      },
    });
    const scheduledActivityIds = new Set(
      futureScheduleSlots.map((slot) => slot.schedule.activityId),
    );
    const stockUpdates: StockUpdateResult[] = [];
    const sellableStockNeeds = new Map<string, number>();
    const slotStockNeeds = new Map<
      string,
      {
        quantity: number;
        activityId: string;
      }
    >();

    for (const item of items) {
      const sellable = sellablesById.get(item.sellableId);
      if (!sellable) {
        continue;
      }

      const usesScheduleStock =
        sellable.type === SellableType.access &&
        scheduledActivityIds.has(sellable.activityId);

      if (usesScheduleStock) {
        if (item.scheduleSlotId && sellable.step > 1) {
          throw new BadRequestException(
            `El pack "${sellable.name}" no puede elegir horario durante el checkout.`,
          );
        }

        if (item.scheduleSlotId) {
          const existing = slotStockNeeds.get(item.scheduleSlotId);
          slotStockNeeds.set(item.scheduleSlotId, {
            activityId: sellable.activityId,
            quantity: (existing?.quantity ?? 0) + item.quantity,
          });
        }
      } else {
        if (item.scheduleSlotId) {
          throw new BadRequestException(
            `El ítem "${sellable.name}" no requiere horario.`,
          );
        }

        sellableStockNeeds.set(
          item.sellableId,
          (sellableStockNeeds.get(item.sellableId) ?? 0) + item.quantity,
        );
      }

      stockUpdates.push({
        sellableId: item.sellableId,
        quantity: item.quantity,
        unitPrice: sellable.price,
      });
    }

    if (slotStockNeeds.size > 0) {
      const requestedSlotIds = [...slotStockNeeds.keys()];
      const scheduleSlots = await tx.scheduleSlot.findMany({
        where: {
          id: {
            in: requestedSlotIds,
          },
        },
        select: {
          id: true,
          startDate: true,
          availableOccupancy: true,
          isActive: true,
          schedule: {
            select: {
              activityId: true,
            },
          },
        },
      });
      const scheduleSlotsById = new Map(
        scheduleSlots.map((slot) => [slot.id, slot]),
      );

      for (const [scheduleSlotId, need] of slotStockNeeds) {
        const scheduleSlot = scheduleSlotsById.get(scheduleSlotId);

        if (!scheduleSlot) {
          throw new BadRequestException('No encontramos el cupo horario');
        }

        if (scheduleSlot.schedule.activityId !== need.activityId) {
          throw new BadRequestException(
            'Este cupo horario no pertenece a esta actividad',
          );
        }

        if (!scheduleSlot.isActive || scheduleSlot.startDate <= now) {
          throw new BadRequestException('Este cupo horario no está disponible');
        }

        if (scheduleSlot.availableOccupancy < need.quantity) {
          throw new BadRequestException(
            `No hay cupo suficiente para el horario seleccionado. Hay ${scheduleSlot.availableOccupancy} disponible(s) y pediste ${need.quantity}.`,
          );
        }

        const updateResult = await tx.scheduleSlot.updateMany({
          where: {
            id: scheduleSlotId,
            availableOccupancy: { gte: need.quantity },
            isActive: true,
            startDate: { gt: now },
            schedule: {
              activityId: need.activityId,
            },
          },
          data: {
            availableOccupancy: {
              decrement: need.quantity,
            },
          },
        });

        if (updateResult.count === 0) {
          throw new BadRequestException(
            'El cupo del horario cambió mientras procesábamos la orden. Intentá de nuevo.',
          );
        }
      }
    }

    for (const [sellableId, quantity] of sellableStockNeeds) {
      const sellable = sellablesById.get(sellableId);
      if (!sellable) {
        continue;
      }

      const updateResult = await tx.sellable.updateMany({
        where: {
          id: sellableId,
          availableAmount: { gte: quantity },
        },
        data: {
          availableAmount: { decrement: quantity },
        },
      });

      if (updateResult.count === 0) {
        throw new BadRequestException(
          `No hay stock suficiente para "${sellable.name}". Hay ${sellable.availableAmount} disponible(s) y pediste ${quantity}.`,
        );
      }
    }

    return stockUpdates;
  }
}
