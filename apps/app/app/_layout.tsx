import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initApi } from '@pulse/api-client';
import { ThemeProvider } from '../design-system';
import { AuthProvider } from '../contexts/AuthContext';
import { AuthPromptProvider } from '../contexts/AuthPromptContext';
import { supabase } from '../lib/supabase';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
    },
  },
});

export default function RootLayout() {
  const [, setCurrentToken] = React.useState<string | null>(null);

  // Listen for auth state changes and update API client
  React.useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const token = session?.access_token || null;
      setCurrentToken(token);

      // Reinitialize API client with new token
      initApi({
        baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
        getToken: () => token,
      });
    });

    // Initialize with current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      const token = session?.access_token || null;
      setCurrentToken(token);

      initApi({
        baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
        getToken: () => token,
      });
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AuthPromptProvider>
            <ThemeProvider>
              <Stack
                screenOptions={{
                  headerShown: false,
                }}
              >
                <Stack.Screen name="index" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="landing" />
                <Stack.Screen name="sign-in" />
                <Stack.Screen name="onboarding" />
                <Stack.Screen name="password-recovery" />
              </Stack>
            </ThemeProvider>
          </AuthPromptProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
