import { Injectable } from '@nestjs/common';
import { Sellable, SellableType } from '@prisma/client';
import { OrderItemDto } from '@/order/presentation/dtos/create-order.dto';

export interface SellableValidationResult {
  isValid: boolean;
  reason?: string;
}

@Injectable()
export class SellableDomainService {
  validateSellableData(data: Partial<Sellable>): void {
    if (data.price && Number(data.price) < 0) {
      throw new Error('Price cannot be negative');
    }

    if (data.quantity && data.quantity < 0) {
      throw new Error('Quantity cannot be negative');
    }

    if (data.name && data.name.trim().length === 0) {
      throw new Error('Name cannot be empty');
    }
  }

  validateAccessType(type: SellableType): void {
    if (type !== SellableType.access) {
      throw new Error('Only access type sellables are currently supported');
    }
  }

  isVisible(sellable: Sellable): boolean {
    return sellable.visible;
  }

  hasStock(sellable: Sellable): boolean {
    return sellable.quantity > 0;
  }

  validateSellableAvailability(
    sellable: Sellable,
    requestedQuantity: number,
    scheduleSlotAvailability?: number, // For schedule-linked sellables
  ): SellableValidationResult {
    // If sellable is linked to schedules, validate against slot availability instead of stock
    if ((sellable as any).linkedToSchedules) {
      if (scheduleSlotAvailability === undefined) {
        return {
          isValid: false,
          reason: `Schedule slot availability must be provided for schedule-linked sellable "${sellable.name}"`,
        };
      }

      if (scheduleSlotAvailability < requestedQuantity) {
        return {
          isValid: false,
          reason: `Insufficient availability for time slot. Available: ${scheduleSlotAvailability}, Requested: ${requestedQuantity}`,
        };
      }
    } else {
      // Traditional stock validation
      if (sellable.availableAmount < requestedQuantity) {
        return {
          isValid: false,
          reason: `Insufficient quantity for sellable "${sellable.name}". Available: ${sellable.availableAmount}, Requested: ${requestedQuantity}`,
        };
      }
    }

    if (!sellable.visible) {
      return {
        isValid: false,
        reason: `Sellable "${sellable.name}" is not visible`,
      };
    }

    if (requestedQuantity < sellable.minQuantity) {
      return {
        isValid: false,
        reason: `Minimum quantity for "${sellable.name}" is ${sellable.minQuantity}`,
      };
    }

    if (requestedQuantity > sellable.maxQuantity) {
      return {
        isValid: false,
        reason: `Maximum quantity for "${sellable.name}" is ${sellable.maxQuantity}`,
      };
    }

    return {
      isValid: true,
    };
  }

  validateOrderItems(
    items: OrderItemDto[],
    sellables: Sellable[],
  ): SellableValidationResult {
    for (const item of items) {
      const sellable = sellables.find((s) => s.id === item.sellableId);

      if (!sellable) {
        return {
          isValid: false,
          reason: `Sellable with ID ${item.sellableId} not found`,
        };
      }

      const availabilityCheck = this.validateSellableAvailability(
        sellable,
        item.quantity,
      );

      if (!availabilityCheck.isValid) {
        return availabilityCheck;
      }
    }

    return {
      isValid: true,
    };
  }

  /**
   * Validate if linkedToSchedules flag can be changed
   * Once a sellable has sold items, the flag cannot be changed
   */
  canChangeLinkedToSchedulesFlag(
    sellable: Sellable,
    hasSoldItems: boolean,
  ): { canChange: boolean; reason?: string } {
    if (hasSoldItems && (sellable as any).linkedToSchedules) {
      return {
        canChange: false,
        reason:
          'Cannot disable schedule linking for sellables that have already been sold',
      };
    }

    return { canChange: true };
  }

  /**
   * Determine if stock validation should be bypassed
   */
  shouldBypassStockValidation(sellable: Sellable): boolean {
    return (sellable as any).linkedToSchedules === true;
  }

  /**
   * Validate sellable for schedule slot purchase
   */
  validateScheduleSlotPurchase(
    sellable: Sellable,
    requestedQuantity: number,
    slotAvailability: number,
  ): SellableValidationResult {
    if (!(sellable as any).linkedToSchedules) {
      return {
        isValid: false,
        reason: 'Sellable is not linked to schedules',
      };
    }

    return this.validateSellableAvailability(
      sellable,
      requestedQuantity,
      slotAvailability,
    );
  }
}
