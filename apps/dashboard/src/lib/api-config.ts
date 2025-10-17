import { supabase } from './supabase';

// Token cache to avoid repeated async calls
let cachedToken: string | null = null;

// Initialize token cache and listen for auth changes
const initializeTokenCache = () => {
  // Set initial token
  supabase.auth.getSession().then(({ data: { session } }) => {
    cachedToken = session?.access_token || null;
  });

  // Listen for auth state changes to update cache
  supabase.auth.onAuthStateChange((event, session) => {
    cachedToken = session?.access_token || null;
  });
};

// Get token from cache (synchronous)
export const getAuthToken = () => cachedToken;

// Initialize the token cache
initializeTokenCache();