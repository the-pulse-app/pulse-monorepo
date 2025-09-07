import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initApi } from '@pulse/api-client';
import { AuthProvider } from './contexts/AuthContext';

initApi({
  baseURL: 'http://localhost:3000', //import.meta.env.VITE_API_URL as string,
  getToken: () => localStorage.getItem('access_token'),
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);
