import { Injectable, NotFoundException } from '@nestjs/common';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { UpdateSellableResponse } from '@/sellable/application/types/sellable.types';
import { SellableType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export interface UpdateSellableData {
  type?: SellableType;
  name?: string;
  description?: string | null;
  image?: string | null;
  price?: number;
  quantity?: number;
  minQuantity?: number;
  maxQuantity?: number;
  step?: number;
  transferable?: boolean;
  visible?: boolean;
}

@Injectable()
export class UpdateSellableUseCase {
  constructor(
    private readonly sellableRepository: SellableRepositoryInterface,
    private readonly sellableDomainService: SellableDomainService,
  ) {}

  async execute(
    id: string,
    data: UpdateSellableData,
  ): Promise<UpdateSellableResponse> {
    // Check if sellable exists
    const existingSellable = await this.sellableRepository.findById(id);
    if (!existingSellable) {
      throw new NotFoundException('Sellable not found');
    }

    // Validate type change if provided
    if (data.type) {
      this.sellableDomainService.validateAccessType(data.type);
    }

    // Convert to repository format
    const repositoryData: any = { ...data };
    if (data.price !== undefined) {
      repositoryData.price = new Decimal(data.price);
    }

    // If quantity is being updated, update availableAmount accordingly
    // Calculate the difference and adjust availableAmount
    if (data.quantity !== undefined) {
      const quantityDifference = data.quantity - existingSellable.quantity;
      repositoryData.availableAmount =
        existingSellable.availableAmount + quantityDifference;

      // Ensure availableAmount doesn't go below 0
      if (repositoryData.availableAmount < 0) {
        repositoryData.availableAmount = 0;
      }
    }

    // Validate sellable data
    this.sellableDomainService.validateSellableData(repositoryData);

    const sellable = await this.sellableRepository.update(id, repositoryData);
    return { sellable };
  }
}
