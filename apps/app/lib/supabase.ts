import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { createClient, SupabaseClientOptions } from '@supabase/supabase-js';

const supabaseUrl = 'https://sxeuelkzvuqvsmdtfzxu.supabase.co';
const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4ZXVlbGt6dnVxdnNtZHRmenh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ5MTMxODgsImV4cCI6MjA3MDQ4OTE4OH0.-efnJpjhWB4p7xxpR3v1u6moce9YrsCeqqYAU2D-Zc4';

const isServer = typeof window === 'undefined';

type StorageAdapter = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

const createStorage = (): StorageAdapter => {
  if (isServer) {
    const memoryStore = new Map<string, string>();
    return {
      getItem: async (key: string) => memoryStore.get(key) ?? null,
      setItem: async (key: string, value: string) => {
        memoryStore.set(key, value);
      },
      removeItem: async (key: string) => {
        memoryStore.delete(key);
      },
    } satisfies SupabaseClientOptions['auth']['storage'];
  }

  return AsyncStorage;
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: createStorage(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});
