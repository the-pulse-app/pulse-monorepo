import { Injectable } from '@nestjs/common';
import type { RequestUser } from '@/auth/types/request-user.interface';

export const IMPERSONATION_TOKEN_HEADER = 'x-impersonation-token';

export interface AdminAccessContext {
  organizerId: string | null;
  isGlobalAdmin: boolean;
}

@Injectable()
export class AccessContextService {
  getEffectiveOrganizerId(user: RequestUser): string | null {
    return user.effectiveOrganizerId ?? user?.profiles?.organizer?.id ?? null;
  }

  getAdminAccessContext(user: RequestUser): AdminAccessContext {
    return {
      organizerId: this.getEffectiveOrganizerId(user),
      isGlobalAdmin: user.hasAdmin && !user.isImpersonating,
    };
  }
}
