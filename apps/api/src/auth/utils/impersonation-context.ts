import type { RequestUser } from '@/auth/types/request-user.interface';

export const IMPERSONATE_ORGANIZER_ID_HEADER = 'x-impersonate-organizer-id';

export function resolveEffectiveOrganizerId(
  user: RequestUser,
  impersonatedOrganizerId?: string,
): string | null {
  if (user.hasAdmin && impersonatedOrganizerId) {
    return impersonatedOrganizerId;
  }

  return user?.profiles?.organizer?.id ?? null;
}
