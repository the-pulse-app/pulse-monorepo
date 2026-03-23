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
        'Tenés que indicar `companyId` si tu perfil admin no está asignado a una empresa.',
      );
    }

    if (!params.user.hasEmployer) {
      throw new ForbiddenException(
        'Solo podés acceder al historial del ledger si tenés un perfil employer o admin.',
      );
    }

    if (requestedCompanyId && requestedCompanyId !== employerCompanyId) {
      throw new ForbiddenException(
        'Solo podés acceder al historial del ledger de tu propia empresa.',
      );
    }

    if (!employerCompanyId || employerUnassignedAt) {
      throw new BadRequestException(
        'Tu perfil employer no está asignado a una empresa.',
      );
    }

    return { companyId: employerCompanyId };
  }
}
