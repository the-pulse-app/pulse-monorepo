import { Injectable } from '@nestjs/common';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import {
  FindSellableResponse,
  FindSellablesResponse,
} from '@/sellable/application/types/sellable.types';

@Injectable()
export class FindSellableUseCase {
  constructor(
    private readonly sellableRepository: SellableRepositoryInterface,
  ) {}

  async findById(id: string): Promise<FindSellableResponse> {
    const sellable = await this.sellableRepository.findById(id);
    if (!sellable) {
      return { sellable: null };
    }

    const { hasOrderItems } = await this.sellableRepository.findWithOrderItems(
      id,
    );

    return { sellable, hasOrderItems };
  }

  async findAll(): Promise<FindSellablesResponse> {
    const sellables = await this.sellableRepository.findAll();
    return { sellables };
  }

  async findByActivityId(activityId: string): Promise<FindSellablesResponse> {
    const sellables =
      await this.sellableRepository.findByActivityId(activityId);
    return { sellables };
  }
}
