import { Injectable } from '@nestjs/common';
import {
  AmbassadorCodeRepositoryInterface,
} from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';
import type { ValidateAmbassadorCodeResponseDto } from '@/ambassador-codes/presentation/dtos/validate-ambassador-code.dto';

@Injectable()
export class ValidateAmbassadorCodeUseCase {
  constructor(
    private readonly ambassadorCodeRepository: AmbassadorCodeRepositoryInterface,
  ) {}

  async execute(
    activityId: string,
    code: string,
  ): Promise<ValidateAmbassadorCodeResponseDto> {
    const found = await this.ambassadorCodeRepository.findByCode(code);

    if (!found) {
      return {
        valid: false,
        message: 'Código no encontrado',
      };
    }

    if (found.activityId !== activityId) {
      return {
        valid: false,
        message: 'El código no pertenece a la actividad seleccionada',
      };
    }

    if (!found.isActive || found.invalidatedAt) {
      return {
        valid: false,
        message: 'El código está inactivo',
      };
    }

    const expiresAt = found.expiresAt;
    if (expiresAt && expiresAt.getTime() <= Date.now()) {
      return {
        valid: false,
        message: 'El código está expirado',
      };
    }

    return {
      valid: true,
      message: 'Código válido',
      ambassadorCodeId: found.id,
      ambassadorId: found.ambassadorId,
      discountType: found.discountType,
      discountValue: found.discountValue ?? null,
      expiresAt: expiresAt ?? null,
    };
  }
}
