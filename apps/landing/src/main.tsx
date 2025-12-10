import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import { initApi } from '@pulse/api-client';

// Create QueryClient outside of any component
// const queryClient = new QueryClient({
//   defaultOptions: {
//     queries: {
//       staleTime: 5 * 60 * 1000, // 5 minutes
//       gcTime: 10 * 60 * 1000, // 10 minutes
//     },
//   },
// });

// Initialize API client
initApi({
  baseURL: 'https://pulse-monorepo-567909891624.europe-west1.run.app',
});

// Lazy load the App to ensure QueryClient is available
const App = lazy(() => import('./App'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      {/* <QueryClientProvider client={queryClient}> */}
      <Suspense fallback={<div>Loading...</div>}>
        <App />
      </Suspense>
      {/* </QueryClientProvider> */}
    </BrowserRouter>
  </StrictMode>,
);
