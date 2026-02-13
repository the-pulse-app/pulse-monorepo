import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { userControllerSearch } from '@pulse/api-client/react';
import { useAuth } from '../contexts/AuthContext';

const MIN_SEARCH_CHARS = 3;
const DEBOUNCE_MS = 400;

export type SearchUserByEmailResult = Awaited<
  ReturnType<typeof userControllerSearch>
>[number];

export type UserSearchFilters = {
  userType?: 'customer' | 'ambassador' | 'organizer' | 'collaborator' | 'admin';
  role?: 'customer' | 'ambassador' | 'organizer' | 'collaborator' | 'admin';
  onlyAmbassadors?: boolean;
  limit?: number;
  page?: number;
};

export function useSearchUserByEmail(
  email: string,
  enabled: boolean,
  filters?: UserSearchFilters,
) {
  const { user } = useAuth();
  const [debouncedEmail, setDebouncedEmail] = useState<string | null>(null);
  const stableFilters = useMemo(
    () => ({
      userType: filters?.userType,
      role: filters?.role,
      onlyAmbassadors: filters?.onlyAmbassadors,
      limit: filters?.limit,
      page: filters?.page,
    }),
    [filters?.userType, filters?.role, filters?.onlyAmbassadors, filters?.limit, filters?.page],
  );

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);
  const currentUserEmail = useMemo(
    () => user?.email?.trim().toLowerCase() ?? '',
    [user?.email],
  );

  const minCharsReached = normalizedEmail.length >= MIN_SEARCH_CHARS;
  const isSelfSearch =
    normalizedEmail.length > 0 && normalizedEmail === currentUserEmail;
  const canSearch = enabled && minCharsReached && !isSelfSearch;

  useEffect(() => {
    if (!canSearch) {
      setDebouncedEmail(null);
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedEmail(normalizedEmail);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [canSearch, normalizedEmail]);

  const query = useQuery({
    queryKey: ['search-user-by-email', debouncedEmail, stableFilters],
    queryFn: () =>
      userControllerSearch({
        email: debouncedEmail!,
        ...stableFilters,
      } as any),
    enabled: !!debouncedEmail,
  });

  const users = Array.isArray(query.data)
    ? (query.data as SearchUserByEmailResult[])
    : [];

  return {
    users,
    isLoading: query.isFetching,
    isError: query.isError,
    error: query.error ?? null,
    hasSearched: !!debouncedEmail,
    minCharsReached,
    isSelfSearch,
  };
}

export function useSearchAmbassadorsByEmail(email: string, enabled: boolean) {
  return useSearchUserByEmail(email, enabled, { onlyAmbassadors: true });
}
