import { Injectable, NotFoundException } from '@nestjs/common';
import { AmbassadorCodeRepositoryInterface } from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';
import type { AmbassadorActivityCode } from '@prisma/client';

@Injectable()
export class UpdateAmbassadorCodeUseCase {
  constructor(
    private readonly ambassadorCodeRepository: AmbassadorCodeRepositoryInterface,
  ) {}

  async execute(
    id: string,
    updates: { isActive?: boolean },
  ): Promise<AmbassadorActivityCode> {
    const existing = await this.ambassadorCodeRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Ambassador code not found');
    }

    if (typeof updates.isActive === 'boolean') {
      return this.ambassadorCodeRepository.update(id, {
        isActive: updates.isActive,
        invalidatedAt: updates.isActive ? null : new Date(),
      });
    }

    return existing;
  }
}
