import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

type ImpersonationStorage = {
  impersonatedOrganizerId: string;
  impersonatedOrganizationName: string;
};

interface ImpersonationContextType {
  impersonatedOrganizerId: string | null;
  impersonatedOrganizationName: string | null;
  startImpersonation: (organizerId: string, organizationName: string) => void;
  stopImpersonation: () => void;
}

const STORAGE_KEY = 'pulse.impersonation';

const ImpersonationContext = createContext<ImpersonationContextType | undefined>(
  undefined,
);

export function ImpersonationProvider({ children }: { children: React.ReactNode }) {
  const [impersonatedOrganizerId, setImpersonatedOrganizerId] = useState<string | null>(null);
  const [impersonatedOrganizationName, setImpersonatedOrganizationName] =
    useState<string | null>(null);

  useEffect(() => {
    const savedValue = localStorage.getItem(STORAGE_KEY);
    if (!savedValue) {
      return;
    }

    try {
      const parsed = JSON.parse(savedValue) as Partial<ImpersonationStorage>;
      if (parsed.impersonatedOrganizerId && parsed.impersonatedOrganizationName) {
        setImpersonatedOrganizerId(parsed.impersonatedOrganizerId);
        setImpersonatedOrganizationName(parsed.impersonatedOrganizationName);
      }
    } catch (error) {
      console.error('Failed to parse impersonation state', error);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const persist = useCallback(
    (nextOrganizerId: string | null, nextOrganizationName: string | null) => {
      if (!nextOrganizerId || !nextOrganizationName) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          impersonatedOrganizerId: nextOrganizerId,
          impersonatedOrganizationName: nextOrganizationName,
        } satisfies ImpersonationStorage),
      );
    },
    [],
  );

  const startImpersonation = useCallback(
    (organizerId: string, organizationName: string) => {
      setImpersonatedOrganizerId(organizerId);
      setImpersonatedOrganizationName(organizationName);
      persist(organizerId, organizationName);
    },
    [persist],
  );

  const stopImpersonation = useCallback(() => {
    setImpersonatedOrganizerId(null);
    setImpersonatedOrganizationName(null);
    persist(null, null);
  }, [persist]);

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
    throw new Error('useImpersonation must be used within an ImpersonationProvider');
  }

  return context;
}
