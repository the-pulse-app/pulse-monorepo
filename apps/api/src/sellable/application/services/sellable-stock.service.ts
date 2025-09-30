import { Injectable } from '@nestjs/common';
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

        if (!sellable) {
          throw new Error(`Sellable with ID ${item.sellableId} not found`);
        }

        // Check if we have enough stock
        if (sellable.availableAmount < item.quantity) {
          throw new Error(
            `Insufficient stock for "${sellable.name}". Available: ${sellable.availableAmount}, Requested: ${item.quantity}`,
          );
        }

        // Update available amount atomically
        // This uses optimistic locking - will fail if availableAmount changed
        await tx.sellable.update({
          where: {
            id: item.sellableId,
            availableAmount: sellable.availableAmount, // Optimistic lock
          },
          data: {
            availableAmount: sellable.availableAmount - item.quantity,
          },
        });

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
