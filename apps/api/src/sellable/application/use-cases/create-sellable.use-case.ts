import { Injectable } from '@nestjs/common';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { SellableDomainService } from '@/sellable/domain/services/sellable.domain-service';
import { CreateSellableResponse } from '@/sellable/application/types/sellable.types';
import { SellableType } from '@prisma/client';

export interface CreateSellableData {
  activityId: string;
  scheduleId?: string | null;
  type: SellableType;
  name: string;
  description?: string | null;
  image?: string | null;
  price: number;
  quantity: number;
  minQuantity?: number;
  maxQuantity?: number;
  step?: number;
  transferable?: boolean;
  visible?: boolean;
  linkedToSchedules?: boolean;
}

@Injectable()
export class CreateSellableUseCase {
  constructor(
    private readonly sellableRepository: SellableRepositoryInterface,
    private readonly sellableDomainService: SellableDomainService,
  ) {}

  async execute(data: CreateSellableData): Promise<CreateSellableResponse> {
    // Validate access type only for now
    this.sellableDomainService.validateAccessType(data.type);

    // Convert to repository format
    const repositoryData = {
      activityId: data.activityId,
      scheduleId: data.scheduleId ?? null,
      type: data.type,
      name: data.name,
      description: data.description ?? null,
      image: data.image ?? null,
      price: data.price,
      quantity: data.quantity,
      availableAmount: data.quantity, // Initialize availableAmount to equal quantity
      minQuantity: data.minQuantity ?? 1,
      maxQuantity: data.maxQuantity ?? 2,
      step: data.step ?? 1,
      transferable: data.transferable ?? false,
      visible: data.visible ?? false,
      linkedToSchedules: data.linkedToSchedules ?? false,
    };

    // Validate sellable data
    this.sellableDomainService.validateSellableData(repositoryData);

    const sellable = await this.sellableRepository.create(repositoryData);
    return { sellable };
  }
}
