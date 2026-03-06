import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initApi } from '@pulse/api-client';
import { getAuthToken } from './lib/api-config';
import { supabase } from './lib/supabase';

const getImpersonationHeaders = () => {
  try {
    const stored = localStorage.getItem('pulse.impersonation');
    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored) as {
      token?: string;
      expiresAt?: string;
    };

    if (!parsed.token || !parsed.expiresAt) {
      return null;
    }

    if (Date.parse(parsed.expiresAt) <= Date.now()) {
      localStorage.removeItem('pulse.impersonation');
      return null;
    }

    return {
      'x-impersonation-token': parsed.token,
    };
  } catch {
    return null;
  }
};

initApi({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  authBaseURL: import.meta.env.VITE_API_URL_AUTH, // Optional: separate auth service URL
  getToken: getAuthToken,
  getExtraHeaders: getImpersonationHeaders,
  onUnauthorized: async (error) => {
    console.error('Unauthorized error:', error);
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Failed to sign out after unauthorized error:', error);
    } finally {
      localStorage.clear();
      window.location.replace('/landing');
    }
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
