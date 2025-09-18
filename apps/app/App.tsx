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
    return 'eyJhbGciOiJIUzI1NiIsImtpZCI6Iks0UVlFRlN5UHY0ZnowRFoiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3N4ZXVlbGt6dnVxdnNtZHRmenh1LnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIyMmQ2ZGE1OS00NTljLTQyMTctOWZiNC04Zjc4NjdmOTFhMTQiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU4MTY0NjI0LCJpYXQiOjE3NTgxNjEwMjQsImVtYWlsIjoic2FudGlhZ29hbGVqYWRpYXpAZ21haWwuY29tIiwicGhvbmUiOiIiLCJhcHBfbWV0YWRhdGEiOnsicHJvdmlkZXIiOiJlbWFpbCIsInByb3ZpZGVycyI6WyJlbWFpbCJdfSwidXNlcl9tZXRhZGF0YSI6eyJlbWFpbCI6InNhbnRpYWdvYWxlamFkaWF6QGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaG9uZV92ZXJpZmllZCI6ZmFsc2UsInN1YiI6IjIyZDZkYTU5LTQ1OWMtNDIxNy05ZmI0LThmNzg2N2Y5MWExNCJ9LCJyb2xlIjoiYXV0aGVudGljYXRlZCIsImFhbCI6ImFhbDEiLCJhbXIiOlt7Im1ldGhvZCI6Im90cCIsInRpbWVzdGFtcCI6MTc1ODE2MTAyNH1dLCJzZXNzaW9uX2lkIjoiMTllMDEzMzktNjljMi00YmE1LTlkNWMtM2JjOTBlZDYwZmNmIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.MbTnBCoNSep7XSHvOk8gI9sNDGPHTGpCF8TEJaJVXDw';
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
