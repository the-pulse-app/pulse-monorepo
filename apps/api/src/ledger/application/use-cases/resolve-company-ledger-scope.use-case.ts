import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { RequestUser } from '@/auth/types/request-user.interface';

@Injectable()
export class ResolveCompanyLedgerScopeUseCase {
  execute(params: { user: RequestUser; companyId?: string }): {
    companyId: string;
  } {
    const requestedCompanyId = params.companyId?.trim() || null;
    const employerCompanyId = params.user.profiles?.employer?.companyId ?? null;
    const employerUnassignedAt =
      params.user.profiles?.employer?.unassignedAt ?? null;

    if (params.user.hasAdmin) {
      if (requestedCompanyId) {
        return { companyId: requestedCompanyId };
      }

      if (employerCompanyId && !employerUnassignedAt) {
        return { companyId: employerCompanyId };
      }

      throw new BadRequestException(
        'El `companyId` es obligatorio cuando el admin no está asignado a una empresa',
      );
    }

    if (!params.user.hasEmployer) {
      throw new ForbiddenException(
        'Solo los empleadores o admins pueden acceder al historial de la cuenta corriente de la empresa',
      );
    }

    if (requestedCompanyId && requestedCompanyId !== employerCompanyId) {
      throw new ForbiddenException(
        'Los empleadores solo pueden acceder al historial de la cuenta corriente de su propia empresa',
      );
    }

    if (!employerCompanyId || employerUnassignedAt) {
      throw new BadRequestException(
        'El perfil de empleador no está asignado a ninguna empresa',
      );
    }

    return { companyId: employerCompanyId };
  }
}
