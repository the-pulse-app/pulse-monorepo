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
    const stockUpdates: StockUpdateResult[] = [];
    const scheduledActivityCache = new Map<string, Promise<boolean>>();

    for (const item of items) {
      // Get current sellable with stock info
      const sellable = await tx.sellable.findUnique({
        where: { id: item.sellableId },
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

      if (!sellable) {
        throw new BadRequestException(
          `No encontramos el ítem con ID ${item.sellableId}`,
        );
      }

      const hasFutureScheduleSlots = await this.hasFutureScheduleSlots(
        sellable.activityId,
        tx,
        scheduledActivityCache,
      );
      const usesScheduleStock =
        sellable.type === SellableType.access && hasFutureScheduleSlots;

      if (usesScheduleStock) {
        if (!item.scheduleSlotId) {
          stockUpdates.push({
            sellableId: item.sellableId,
            quantity: item.quantity,
            unitPrice: sellable.price,
          });
          continue;
        }

        if (sellable.step > 1) {
          throw new BadRequestException(
            `El pack "${sellable.name}" no puede elegir horario durante el checkout.`,
          );
        }

        const scheduleSlot = await tx.scheduleSlot.findUnique({
          where: { id: item.scheduleSlotId },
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

        if (!scheduleSlot) {
          throw new BadRequestException('No encontramos el cupo horario');
        }

        if (scheduleSlot.schedule.activityId !== sellable.activityId) {
          throw new BadRequestException(
            'Este cupo horario no pertenece a esta actividad',
          );
        }

        if (!scheduleSlot.isActive || scheduleSlot.startDate <= new Date()) {
          throw new BadRequestException('Este cupo horario no está disponible');
        }

        if (scheduleSlot.availableOccupancy < item.quantity) {
          throw new BadRequestException(
            `No hay cupo suficiente para el horario seleccionado. Hay ${scheduleSlot.availableOccupancy} disponible(s) y pediste ${item.quantity}.`,
          );
        }

        const updateResult = await tx.scheduleSlot.updateMany({
          where: {
            id: item.scheduleSlotId,
            availableOccupancy: { gte: item.quantity },
            isActive: true,
            startDate: { gt: new Date() },
            schedule: {
              activityId: sellable.activityId,
            },
          },
          data: {
            availableOccupancy: {
              decrement: item.quantity,
            },
          },
        });

        if (updateResult.count === 0) {
          throw new BadRequestException(
            'El cupo del horario cambió mientras procesábamos la orden. Intentá de nuevo.',
          );
        }
      } else {
        if (item.scheduleSlotId) {
          throw new BadRequestException(
            `El ítem "${sellable.name}" no requiere horario.`,
          );
        }

        const updateResult = await tx.sellable.updateMany({
          where: {
            id: item.sellableId,
            availableAmount: { gte: item.quantity },
          },
          data: {
            availableAmount: { decrement: item.quantity },
          },
        });

        if (updateResult.count === 0) {
          throw new BadRequestException(
            `No hay stock suficiente para "${sellable.name}". Hay ${sellable.availableAmount} disponible(s) y pediste ${item.quantity}.`,
          );
        }
      }

      stockUpdates.push({
        sellableId: item.sellableId,
        quantity: item.quantity,
        unitPrice: sellable.price,
      });
    }

    return stockUpdates;
  }

  private hasFutureScheduleSlots(
    activityId: string,
    tx: Prisma.TransactionClient,
    cache: Map<string, Promise<boolean>>,
  ): Promise<boolean> {
    const cached = cache.get(activityId);
    if (cached) {
      return cached;
    }

    const result = tx.scheduleSlot
      .count({
        where: {
          startDate: { gt: new Date() },
          schedule: {
            activityId,
          },
        },
      })
      .then((count) => count > 0);

    cache.set(activityId, result);
    return result;
  }
}
