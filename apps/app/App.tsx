import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initApi } from '@pulse/api-client';
import { ThemeProvider } from './design-system';
import { RootNavigator } from './navigation';

// Initialize the API client
initApi({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
  getToken: () => {
    // TODO: Implement token retrieval logic
    return null;
  },
});

// Create a client
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
