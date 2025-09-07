import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initApi } from '@pulse/api-client';

initApi({
  baseURL: 'http://localhost:3000', //import.meta.env.VITE_API_URL as string,
  getToken: () => localStorage.getItem('access_token'),
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
