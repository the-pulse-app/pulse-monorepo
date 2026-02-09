import { Injectable } from '@nestjs/common';
import type {
  AmbassadorCodeFilters,
  AmbassadorCodeWithRelations,
} from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';
import { AmbassadorCodeRepositoryInterface } from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';

@Injectable()
export class FindAmbassadorCodesAdminUseCase {
  constructor(
    private readonly ambassadorCodeRepository: AmbassadorCodeRepositoryInterface,
  ) {}

  async execute(
    filters: AmbassadorCodeFilters,
  ): Promise<AmbassadorCodeWithRelations[]> {
    return this.ambassadorCodeRepository.findWithFilters(filters);
  }
}
