import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import React, { Suspense } from 'react';

// Import the generated route tree
import { routeTree } from './routeTree.gen';
import { AuthProvider } from './contexts/AuthContext';

// // Conditionally import React Query devtools only in development
// const ReactQueryDevtools = import.meta.env.DEV
//   ? React.lazy(() =>
//       import('@tanstack/react-query-devtools').then((res) => ({
//         default: res.ReactQueryDevtools,
//       })),
//     )
//   : () => null;

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: false,
    },
  },
});
console.log('🚀 ~ queryClient:', queryClient);

// Create a new router instance
const router = createRouter({ routeTree });

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        {/* {import.meta.env.DEV && (
          <Suspense fallback={null}>
            <ReactQueryDevtools initialIsOpen={false} />
          </Suspense>
        )} */}
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
