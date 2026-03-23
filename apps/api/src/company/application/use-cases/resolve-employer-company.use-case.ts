import { ForbiddenException, Injectable } from '@nestjs/common';
import type { RequestUser } from '@/auth/types/request-user.interface';

@Injectable()
export class ResolveEmployerCompanyUseCase {
  execute(user: RequestUser): { companyId: string } {
    if (!user.hasEmployer) {
      throw new ForbiddenException(
        'Solo podés acceder a estos recursos si tenés un perfil employer.',
      );
    }

    const companyId = user.profiles?.employer?.companyId ?? null;

    if (!companyId) {
      throw new ForbiddenException(
        'Tu perfil employer tiene que estar asignado a una empresa.',
      );
    }

    return { companyId };
  }
}
