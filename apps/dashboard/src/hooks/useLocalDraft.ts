import { useCallback, useEffect, useMemo, useRef } from 'react';

interface UseLocalDraftOptions {
  version?: number;
  debounceMs?: number;
}

type DraftPayload<T> = {
  version: number;
  updatedAt: string;
  data: T;
};

const DEFAULT_VERSION = 1;
const DEFAULT_DEBOUNCE_MS = 400;

export function useLocalDraft<T>(
  key: string,
  options: UseLocalDraftOptions = {},
) {
  const version = options.version ?? DEFAULT_VERSION;
  const debounceMs = options.debounceMs ?? DEFAULT_DEBOUNCE_MS;
  const timeoutRef = useRef<number | null>(null);
  const pendingDataRef = useRef<T | null>(null);

  const read = useCallback((): T | null => {
    if (typeof window === 'undefined') return null;

    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;

      const parsed = JSON.parse(raw) as DraftPayload<T>;
      if (!parsed || typeof parsed !== 'object' || parsed.version !== version) {
        window.localStorage.removeItem(key);
        return null;
      }

      return parsed.data ?? null;
    } catch {
      window.localStorage.removeItem(key);
      return null;
    }
  }, [key, version]);

  const write = useCallback(
    (data: T) => {
      if (typeof window === 'undefined') return;
      const payload: DraftPayload<T> = {
        version,
        updatedAt: new Date().toISOString(),
        data,
      };
      window.localStorage.setItem(key, JSON.stringify(payload));
    },
    [key, version],
  );

  const writeDebounced = useCallback(
    (data: T) => {
      if (typeof window === 'undefined') return;
      pendingDataRef.current = data;
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => {
        if (pendingDataRef.current !== null) {
          write(pendingDataRef.current);
          pendingDataRef.current = null;
        }
        timeoutRef.current = null;
      }, debounceMs);
    },
    [debounceMs, write],
  );

  const clear = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    pendingDataRef.current = null;
    window.localStorage.removeItem(key);
  }, [key]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (pendingDataRef.current !== null) {
        write(pendingDataRef.current);
        pendingDataRef.current = null;
      }
    };
  }, [write]);

  return useMemo(
    () => ({
      read,
      write,
      writeDebounced,
      clear,
    }),
    [read, write, writeDebounced, clear],
  );
}
