import { Injectable, NotFoundException } from '@nestjs/common';
import { SellableRepositoryInterface } from '@/sellable/domain/interfaces/sellable.repository-interface';
import { DeleteSellableResponse } from '@/sellable/application/types/sellable.types';

@Injectable()
export class DeleteSellableUseCase {
  constructor(
    private readonly sellableRepository: SellableRepositoryInterface,
  ) {}

  async execute(id: string): Promise<DeleteSellableResponse> {
    // Check if sellable exists
    const existingSellable = await this.sellableRepository.findById(id);
    if (!existingSellable) {
      throw new NotFoundException('No encontramos el ítem');
    }

    await this.sellableRepository.delete(id);
    return { success: true };
  }
}
