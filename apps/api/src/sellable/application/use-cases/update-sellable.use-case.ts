import { Injectable, BadRequestException } from '@nestjs/common';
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
  linkedToSchedules?: boolean;
  isClaimableFree?: boolean;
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
    // Check if sellable exists and get sold items status
    const {
      sellable: existingSellable,
      hasSoldItems,
      hasOrderItems,
    } = await this.sellableRepository.findWithOrderItems(id);

    // Validate type change if provided
    if (data.type) {
      this.sellableDomainService.validateSupportedType(data.type);
    }

    // Validate linkedToSchedules flag change if provided
    if (data.linkedToSchedules !== undefined) {
      const flagChangeValidation =
        this.sellableDomainService.canChangeLinkedToSchedulesFlag(
          existingSellable,
          hasSoldItems,
        );

      if (!flagChangeValidation.canChange) {
        throw new BadRequestException(flagChangeValidation.reason);
      }
    }

    // Convert to repository format
    const repositoryData: any = { ...data };
    if (data.price !== undefined) {
      const requestedPrice = new Decimal(data.price);

      if (hasOrderItems && !requestedPrice.equals(existingSellable.price)) {
        throw new BadRequestException(
          'Cannot update sellable price after at least one order item exists',
        );
      }

      repositoryData.price = requestedPrice;
    }

    // If quantity is being updated, update availableAmount accordingly
    // But only if not linked to schedules (stock managed per slot in that case)
    if (data.quantity !== undefined) {
      const isLinkedToSchedules =
        data.linkedToSchedules ?? existingSellable.linkedToSchedules;

      if (!isLinkedToSchedules) {
        // Traditional stock management
        const quantityDifference = data.quantity - existingSellable.quantity;
        repositoryData.availableAmount =
          existingSellable.availableAmount + quantityDifference;

        // Ensure availableAmount doesn't go below 0
        if (repositoryData.availableAmount < 0) {
          repositoryData.availableAmount = 0;
        }
      }
      // If linked to schedules, don't update availableAmount - it's managed per slot
    }

    const isClaimableFree =
      data.isClaimableFree ?? existingSellable.isClaimableFree;
    if (isClaimableFree) {
      repositoryData.price = 0;
      repositoryData.minQuantity = 1;
      repositoryData.maxQuantity = 1;
      repositoryData.step = 1;
      repositoryData.type = SellableType.access;
    }

    const nextType = (repositoryData.type ??
      existingSellable.type) as SellableType;
    if (nextType === SellableType.merch) {
      repositoryData.scheduleId = null;
      repositoryData.linkedToSchedules = false;
      repositoryData.isClaimableFree = false;
    }

    // Validate sellable data
    try {
      this.sellableDomainService.validateSellableData(repositoryData);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Invalid sellable data',
      );
    }

    const wantsClaimable = isClaimableFree;
    if (wantsClaimable) {
      const existingClaimable =
        await this.sellableRepository.findClaimableFreeByActivityId(
          existingSellable.activityId,
        );
      if (existingClaimable && existingClaimable.id !== existingSellable.id) {
        throw new BadRequestException(
          'This activity already has a claimable free ticket configured',
        );
      }
    }

    const sellable = await this.sellableRepository.update(id, repositoryData);
    return { sellable };
  }
}
