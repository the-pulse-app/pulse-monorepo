import { Injectable } from '@nestjs/common';
import { Sellable, SellableType } from '@prisma/client';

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
}
