import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Dimensions, Platform, Alert } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initApi } from '@pulse/api-client';
import { ThemeProvider, SnackbarProvider, useSnackbar } from '../design-system';
import { AuthProvider } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useExpoUpdates } from '../hooks/useExpoUpdates';
import { useAppTrackingTransparency } from '../hooks/useAppTrackingTransparency';
import { configuration } from '../lib/configuration';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minut
    },
  },
});

function UpdatesHandler() {
  useExpoUpdates((reload) => {
    Alert.alert(
      'Nueva actualización disponible',
      '¿Quieres actualizar la aplicación ahora?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Actualizar',
          onPress: async () => {
            try {
              await reload();
            } catch (error) {
              Alert.alert(
                'Error',
                'No se pudo reiniciar la aplicación. Por favor, ciérrala y vuelve a abrirla.',
              );
            }
          },
          style: 'default',
        },
      ],
    );
  });

  return null;
}

function TrackingHandler() {
  useAppTrackingTransparency();
  return null;
}

export default function RootLayout() {
  const [, setCurrentToken] = React.useState<string | null>(null);
  const hasRedirectedRef = React.useRef(false);
  const router = useRouter();

  const handleUnauthorized = React.useCallback(async () => {
    try {
      queryClient.clear();
      await Promise.all([AsyncStorage.clear(), supabase.auth.signOut()]);
    } catch (error) {
      console.error(
        'Failed to clear local data after unauthorized error:',
        error,
      );
    } finally {
      router.replace('/landing');
    }
  }, [router]);

  React.useEffect(() => {
    if (Platform.OS !== 'web') return;

    const isLocalEnv = ['localhost', '127.0.0.1', '::1'].includes(
      window.location.hostname,
    );

    if (isLocalEnv) return;

    const redirectIfNeeded = (width: number) => {
      if (hasRedirectedRef.current) return;

      // Don't redirect on auth routes
      const currentPath = window.location.pathname;
      const authRoutes = [
        '/password-recovery',
        '/email-verification',
        '/sign-in',
        '/auth-callback',
      ];
      const isAuthRoute = authRoutes.some((route) =>
        currentPath.includes(route),
      );

      if (isAuthRoute) return;

      const desktopBreakpoint = 900; // keep tablets (e.g., iPad Pro 1024px) inside the app
      if (width > desktopBreakpoint) {
        hasRedirectedRef.current = true;
        window.location.replace('https://landing.thepulseapp.com.ar');
      }
    };

    const initialWidth = Dimensions.get('window').width;
    redirectIfNeeded(initialWidth);

    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      redirectIfNeeded(window.width);
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  React.useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const token = session?.access_token || null;
      setCurrentToken(token);
      // Reinitialize API client with new token
      initApi({
        baseURL: configuration().apiUrl,
        getToken: () => token,
        onUnauthorized: handleUnauthorized,
      });
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      const token = session?.access_token || null;
      setCurrentToken(token);

      initApi({
        baseURL: configuration().apiUrl,
        getToken: () => token,
        onUnauthorized: handleUnauthorized,
      });
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <SnackbarProvider>
              <UpdatesHandler />
              <TrackingHandler />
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
                <Stack.Screen name="email-verification" />
              </Stack>
            </SnackbarProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
