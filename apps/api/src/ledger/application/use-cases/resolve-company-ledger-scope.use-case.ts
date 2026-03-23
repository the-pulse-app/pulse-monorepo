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
        'companyId is required when admin is not assigned to a company',
      );
    }

    if (!params.user.hasEmployer) {
      throw new ForbiddenException(
        'Only employers or admins can access company ledger history',
      );
    }

    if (requestedCompanyId && requestedCompanyId !== employerCompanyId) {
      throw new ForbiddenException(
        'Employers can only access their own company ledger history',
      );
    }

    if (!employerCompanyId || employerUnassignedAt) {
      throw new BadRequestException(
        'Employer profile is not assigned to a company',
      );
    }

    return { companyId: employerCompanyId };
  }
}
