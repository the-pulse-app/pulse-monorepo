import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { userControllerSearch } from '@pulse/api-client/react';
import { useAuth } from '../contexts/AuthContext';

const MIN_SEARCH_CHARS = 3;
const DEBOUNCE_MS = 400;

export type SearchUserByEmailResult = Awaited<
  ReturnType<typeof userControllerSearch>
>[number];

export function useSearchUserByEmail(email: string, enabled: boolean) {
  const { user } = useAuth();
  const [debouncedEmail, setDebouncedEmail] = useState<string | null>(null);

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
    queryKey: ['search-user-by-email', debouncedEmail],
    queryFn: () => userControllerSearch({ email: debouncedEmail! }),
    enabled: !!debouncedEmail,
  });

  const users = useMemo(() => {
    if (!Array.isArray(query.data)) return [];

    return (query.data as SearchUserByEmailResult[]).filter((candidate) => {
      const candidateEmail = candidate.email?.trim().toLowerCase();
      return !!candidateEmail && candidateEmail !== currentUserEmail;
    });
  }, [query.data, currentUserEmail]);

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
