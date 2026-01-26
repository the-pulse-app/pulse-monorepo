import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initApi } from '@pulse/api-client';
import { getAuthToken } from './lib/api-config';
import { supabase } from './lib/supabase';

initApi({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  authBaseURL: import.meta.env.VITE_API_URL_AUTH, // Optional: separate auth service URL
  getToken: getAuthToken,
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
