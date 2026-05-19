import { Sellable } from '@prisma/client';
import {
  SellableResponseDto,
  SellableListResponseDto,
} from '@/sellable/presentation/dtos/sellable-response.dto';
import { CreateSellableResponseDto } from '@/sellable/presentation/dtos/create-sellable.dto';
import { UpdateSellableResponseDto } from '@/sellable/presentation/dtos/update-sellable.dto';

export class SellableSerializer {
  static toResponseDto(
    sellable: Sellable & { soldQuantity?: number },
    options?: { hasOrderItems?: boolean; soldQuantity?: number },
  ): SellableResponseDto {
    return {
      id: sellable.id,
      activityId: sellable.activityId,
      type: sellable.type,
      name: sellable.name,
      description: sellable.description,
      image: sellable.image,
      price: Number(sellable.price),
      quantity: sellable.quantity,
      availableAmount: sellable.availableAmount,
      soldQuantity: options?.soldQuantity ?? sellable.soldQuantity,
      minQuantity: sellable.minQuantity,
      maxQuantity: sellable.maxQuantity,
      step: sellable.step,
      transferable: sellable.transferable,
      visible: sellable.visible,
      createdAt: sellable.createdAt,
      updatedAt: sellable.updatedAt,
      linkedToSchedules: sellable.linkedToSchedules,
      isClaimableFree: sellable.isClaimableFree,
      hasOrderItems: options?.hasOrderItems ?? false,
    };
  }

  static toListResponseDto(sellables: Sellable[]): SellableListResponseDto {
    return {
      sellables: sellables.map((sellable) => this.toResponseDto(sellable)),
      total: sellables.length,
    };
  }

  static toCreateResponseDto(
    sellable: Sellable,
    message = 'Sellable created successfully',
  ): CreateSellableResponseDto {
    return {
      message,
      sellable: this.toResponseDto(sellable) as any,
    };
  }

  static toUpdateResponseDto(
    sellable: Sellable,
    message = 'Sellable updated successfully',
  ): UpdateSellableResponseDto {
    return {
      message,
      sellable: this.toResponseDto(sellable) as any,
    };
  }
}
