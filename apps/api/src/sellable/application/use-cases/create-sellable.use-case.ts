import { BadRequestException, Injectable } from '@nestjs/common';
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
  isClaimableFree?: boolean;
}

@Injectable()
export class CreateSellableUseCase {
  constructor(
    private readonly sellableRepository: SellableRepositoryInterface,
    private readonly sellableDomainService: SellableDomainService,
  ) {}

  async execute(data: CreateSellableData): Promise<CreateSellableResponse> {
    this.sellableDomainService.validateSupportedType(data.type);

    // Convert to repository format
    const repositoryData = {
      activityId: data.activityId,
      scheduleId: data.scheduleId ?? null,
      type: data.type,
      name: data.name,
      description: data.description ?? null,
      image: data.image ?? null,
      price: data.isClaimableFree ? 0 : data.price,
      quantity: data.quantity,
      availableAmount: data.quantity, // Initialize availableAmount to equal quantity
      minQuantity: data.isClaimableFree ? 1 : (data.minQuantity ?? 1),
      maxQuantity: data.isClaimableFree ? 1 : (data.maxQuantity ?? 2),
      step: data.isClaimableFree ? 1 : (data.step ?? 1),
      transferable: data.transferable ?? false,
      visible: data.visible ?? false,
      linkedToSchedules:
        data.type === SellableType.merch
          ? false
          : (data.linkedToSchedules ?? false),
      isClaimableFree: data.isClaimableFree ?? false,
    };

    // Validate sellable data
    try {
      this.sellableDomainService.validateSellableData(repositoryData);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Invalid sellable data',
      );
    }

    if (repositoryData.isClaimableFree) {
      const existingClaimable =
        await this.sellableRepository.findClaimableFreeByActivityId(
          repositoryData.activityId,
        );
      if (existingClaimable) {
        throw new BadRequestException(
          'This activity already has a claimable free ticket configured',
        );
      }
    }

    const sellable = await this.sellableRepository.create(repositoryData);
    return { sellable };
  }
}
