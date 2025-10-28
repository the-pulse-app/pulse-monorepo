import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initApi } from '@pulse/api-client';
import { getAuthToken } from './lib/api-config';

// initApi({
//   baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
//   authBaseURL: import.meta.env.VITE_API_URL_AUTH, // Optional: separate auth service URL
//   getToken: getAuthToken,
// });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
