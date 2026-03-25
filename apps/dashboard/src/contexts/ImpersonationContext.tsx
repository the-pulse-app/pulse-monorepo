import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext';

type ImpersonationStorage = {
  token: string;
  expiresAt: string;
  impersonatedOrganizerId: string;
  impersonatedOrganizationName: string;
};

type StartImpersonationApiResponse = {
  token: string;
  expiresAt: string;
  organizerId: string;
};

interface ImpersonationContextType {
  impersonatedOrganizerId: string | null;
  impersonatedOrganizationName: string | null;
  startImpersonation: (
    organizerId: string,
    organizationName: string,
  ) => Promise<void>;
  stopImpersonation: () => Promise<void>;
}

const STORAGE_KEY = 'pulse.impersonation';

const ImpersonationContext = createContext<
  ImpersonationContextType | undefined
>(undefined);

export function ImpersonationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [impersonatedOrganizerId, setImpersonatedOrganizerId] = useState<
    string | null
  >(null);
  const [impersonatedOrganizationName, setImpersonatedOrganizationName] =
    useState<string | null>(null);

  useEffect(() => {
    const savedValue = localStorage.getItem(STORAGE_KEY);
    if (!savedValue) {
      return;
    }

    try {
      const parsed = JSON.parse(savedValue) as Partial<ImpersonationStorage>;
      const isExpired = parsed.expiresAt
        ? Date.parse(parsed.expiresAt) <= Date.now()
        : true;

      if (
        parsed.token &&
        parsed.expiresAt &&
        !isExpired &&
        parsed.impersonatedOrganizerId &&
        parsed.impersonatedOrganizationName
      ) {
        setImpersonatedOrganizerId(parsed.impersonatedOrganizerId);
        setImpersonatedOrganizationName(parsed.impersonatedOrganizationName);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.error('Failed to parse impersonation state', error);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const persist = useCallback(
    (
      nextToken: string | null,
      nextExpiresAt: string | null,
      nextOrganizerId: string | null,
      nextOrganizationName: string | null,
    ) => {
      if (
        !nextToken ||
        !nextExpiresAt ||
        !nextOrganizerId ||
        !nextOrganizationName
      ) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          token: nextToken,
          expiresAt: nextExpiresAt,
          impersonatedOrganizerId: nextOrganizerId,
          impersonatedOrganizationName: nextOrganizationName,
        } satisfies ImpersonationStorage),
      );
    },
    [],
  );

  const startImpersonation = useCallback(
    async (organizerId: string, organizationName: string) => {
      const accessToken = session?.access_token;
      if (!accessToken) {
        throw new Error('Falta el token de autenticación');
      }

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiUrl}/auth/impersonation/start`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          organizerId,
        }),
      });

      if (!response.ok) {
        let message = 'No se pudo iniciar impersonación';
        try {
          const errorBody = (await response.json()) as { message?: string };
          if (errorBody?.message) {
            message = errorBody.message;
          }
        } catch {
          // Ignore JSON parse errors and use default message
        }
        throw new Error(message);
      }

      const payload = (await response.json()) as StartImpersonationApiResponse;
      setImpersonatedOrganizerId(organizerId);
      setImpersonatedOrganizationName(organizationName);
      persist(payload.token, payload.expiresAt, organizerId, organizationName);
      await queryClient.cancelQueries();
      queryClient.removeQueries();
      window.location.replace('/');
    },
    [persist, queryClient, session?.access_token],
  );

  const stopImpersonation = useCallback(async () => {
    setImpersonatedOrganizerId(null);
    setImpersonatedOrganizationName(null);
    persist(null, null, null, null);
    await queryClient.cancelQueries();
    queryClient.removeQueries();
    window.location.replace('/');
  }, [persist, queryClient]);

  const value = useMemo(
    () => ({
      impersonatedOrganizerId,
      impersonatedOrganizationName,
      startImpersonation,
      stopImpersonation,
    }),
    [
      impersonatedOrganizerId,
      impersonatedOrganizationName,
      startImpersonation,
      stopImpersonation,
    ],
  );

  return (
    <ImpersonationContext.Provider value={value}>
      {children}
    </ImpersonationContext.Provider>
  );
}

export function useImpersonation() {
  const context = useContext(ImpersonationContext);
  if (!context) {
    throw new Error(
      '`useImpersonation` tiene que usarse dentro de un `ImpersonationProvider`',
    );
  }

  return context;
}
