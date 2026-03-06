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

    if (data.type === SellableType.merch) {
      if (data.scheduleId) {
        throw new Error('Merch sellables cannot be linked to a schedule');
      }

      if (data.linkedToSchedules) {
        throw new Error('Merch sellables cannot be linked to schedules');
      }

      if (data.isClaimableFree) {
        throw new Error('Merch sellables cannot be claimable free');
      }
    }

    if (data.isClaimableFree) {
      if (data.type && data.type !== SellableType.access) {
        throw new Error('Claimable free ticket must be of type access');
      }

      if (data.price !== undefined && Number(data.price) !== 0) {
        throw new Error('Claimable free ticket must have price 0');
      }

      if (data.minQuantity !== undefined && data.minQuantity !== 1) {
        throw new Error('Claimable free ticket must have minQuantity 1');
      }

      if (data.maxQuantity !== undefined && data.maxQuantity !== 1) {
        throw new Error('Claimable free ticket must have maxQuantity 1');
      }

      if (data.step !== undefined && data.step !== 1) {
        throw new Error('Claimable free ticket must have step 1');
      }
    }
  }

  validateSupportedType(type: SellableType): void {
    if (type !== SellableType.access && type !== SellableType.merch) {
      throw new Error(
        'Only access and merch sellables are currently supported',
      );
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
  ): SellableValidationResult {
    // Traditional stock validation
    if (
      sellable.availableAmount < requestedQuantity &&
      !sellable.linkedToSchedules
    ) {
      return {
        isValid: false,
        reason: `Insufficient quantity for sellable "${sellable.name}". Available: ${sellable.availableAmount}, Requested: ${requestedQuantity}`,
      };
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
}
