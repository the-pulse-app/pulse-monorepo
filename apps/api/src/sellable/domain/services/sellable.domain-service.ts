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
      throw new Error('El precio no puede ser negativo');
    }

    if (data.quantity && data.quantity < 0) {
      throw new Error('La cantidad no puede ser negativa');
    }

    if (data.name && data.name.trim().length === 0) {
      throw new Error('El nombre no puede estar vacío');
    }

    if (data.type === SellableType.merch) {
      if (data.scheduleId) {
        throw new Error(
          'Los ítems de merch no se pueden vincular a un horario',
        );
      }

      if (data.linkedToSchedules) {
        throw new Error('Los ítems de merch no se pueden vincular a horarios');
      }

      if (data.isClaimableFree) {
        throw new Error(
          'Los ítems de merch no pueden ser gratuitos para reclamar',
        );
      }
    }

    if (data.isClaimableFree) {
      if (data.type && data.type !== SellableType.access) {
        throw new Error(
          'El ticket gratuito para reclamar tiene que ser de tipo acceso',
        );
      }

      if (data.price !== undefined && Number(data.price) !== 0) {
        throw new Error(
          'El ticket gratuito para reclamar tiene que tener precio 0',
        );
      }

      if (data.minQuantity !== undefined && data.minQuantity !== 1) {
        throw new Error(
          'El ticket gratuito para reclamar tiene que tener `minQuantity` igual a 1',
        );
      }

      if (data.maxQuantity !== undefined && data.maxQuantity !== 1) {
        throw new Error(
          'El ticket gratuito para reclamar tiene que tener `maxQuantity` igual a 1',
        );
      }

      if (data.step !== undefined && data.step !== 1) {
        throw new Error(
          'El ticket gratuito para reclamar tiene que tener `step` igual a 1',
        );
      }
    }
  }

  validateSupportedType(type: SellableType): void {
    if (type !== SellableType.access && type !== SellableType.merch) {
      throw new Error(
        'Por ahora solo se admiten ítems vendibles de tipo acceso y merch',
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
    options: {
      skipStockValidation?: boolean;
      skipQuantityRules?: boolean;
    } = {},
  ): SellableValidationResult {
    // Traditional stock validation
    if (
      !options.skipStockValidation &&
      sellable.availableAmount < requestedQuantity
    ) {
      return {
        isValid: false,
        reason: `No hay stock suficiente para "${sellable.name}". Hay ${sellable.availableAmount} disponible(s) y pediste ${requestedQuantity}.`,
      };
    }

    if (!sellable.visible) {
      return {
        isValid: false,
        reason: `El ítem "${sellable.name}" no está visible.`,
      };
    }

    if (
      !options.skipQuantityRules &&
      requestedQuantity < sellable.minQuantity
    ) {
      return {
        isValid: false,
        reason: `La cantidad mínima para "${sellable.name}" es ${sellable.minQuantity}.`,
      };
    }

    if (
      !options.skipQuantityRules &&
      requestedQuantity > sellable.maxQuantity
    ) {
      return {
        isValid: false,
        reason: `La cantidad máxima para "${sellable.name}" es ${sellable.maxQuantity}.`,
      };
    }

    return {
      isValid: true,
    };
  }

  validateOrderItems(
    items: OrderItemDto[],
    sellables: Sellable[],
    options: {
      skipStockForSellableIds?: Set<string>;
      skipQuantityRulesForSellableIds?: Set<string>;
    } = {},
  ): SellableValidationResult {
    for (const item of items) {
      const sellable = sellables.find((s) => s.id === item.sellableId);

      if (!sellable) {
        return {
          isValid: false,
          reason: `No encontramos el ítem con ID ${item.sellableId}.`,
        };
      }

      const availabilityCheck = this.validateSellableAvailability(
        sellable,
        item.quantity,
        {
          skipStockValidation: options.skipStockForSellableIds?.has(
            sellable.id,
          ),
          skipQuantityRules: options.skipQuantityRulesForSellableIds?.has(
            sellable.id,
          ),
        },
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
          'No podés desactivar la vinculación con horarios de un ítem que ya tuvo ventas',
      };
    }

    return { canChange: true };
  }
}
