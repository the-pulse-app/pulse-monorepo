import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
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
    const stockUpdates = await Promise.all(
      items.map(async (item) => {
        // Get current sellable with stock info
        const sellable = await tx.sellable.findUnique({
          where: { id: item.sellableId },
          select: {
            id: true,
            price: true,
            availableAmount: true,
            name: true,
          },
        });

        const scheduleSlot = item.scheduleSlotId
          ? await tx.scheduleSlot.findUnique({
              where: { id: item.scheduleSlotId },
              select: {
                id: true,
                availableOccupancy: true,
              },
            })
          : null;

        if (!sellable) {
          throw new BadRequestException(
            `Sellable with ID ${item.sellableId} not found`,
          );
        }

        // Check if we have enough stock
        if (sellable.availableAmount < item.quantity && !scheduleSlot) {
          throw new BadRequestException(
            `Insufficient stock for "${sellable.name}". Available: ${sellable.availableAmount}, Requested: ${item.quantity}`,
          );
        }

        // Update available amount atomically
        // This uses optimistic locking - will fail if availableAmount changed
        if (!scheduleSlot)
          await tx.sellable.update({
            where: {
              id: item.sellableId,
              availableAmount: sellable.availableAmount, // Optimistic lock
            },
            data: {
              availableAmount: sellable.availableAmount - item.quantity,
            },
          });

        if (scheduleSlot) {
          if (scheduleSlot.availableOccupancy < item.quantity) {
            throw new BadRequestException(
              `Insufficient capacity for schedule slot ${scheduleSlot.id}. Available: ${scheduleSlot.availableOccupancy}, Requested: ${item.quantity}`,
            );
          }

          const updateResult = await tx.scheduleSlot.updateMany({
            where: {
              id: item.scheduleSlotId,
              availableOccupancy: { gte: item.quantity },
            },
            data: {
              availableOccupancy: {
                decrement: item.quantity,
              },
            },
          });

          if (updateResult.count === 0) {
            throw new BadRequestException(
              `Schedule slot ${scheduleSlot.id} no longer has enough availability`,
            );
          }
        }

        return {
          sellableId: item.sellableId,
          quantity: item.quantity,
          unitPrice: sellable.price,
        };
      }),
    );

    return stockUpdates;
  }
}
