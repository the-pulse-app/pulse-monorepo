import type { RequestUser } from '@/auth/types/request-user.interface';

export const IMPERSONATION_TOKEN_HEADER = 'x-impersonation-token';

export function resolveEffectiveOrganizerId(user: RequestUser): string | null {
  return user.effectiveOrganizerId ?? user?.profiles?.organizer?.id ?? null;
}
