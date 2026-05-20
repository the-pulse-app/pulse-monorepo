import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Alert, StyleSheet, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initApi } from '@pulse/api-client';
import { ThemeProvider, SnackbarProvider } from '../design-system';
import { AuthProvider } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useExpoUpdates } from '../hooks/useExpoUpdates';
import { useAppTrackingTransparency } from '../hooks/useAppTrackingTransparency';
import { configuration } from '../lib/configuration';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../design-system/tokens/colors';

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
            } catch {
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
      router.replace('/(tabs)/home');
    }
  }, [router]);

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
  }, [handleUnauthorized]);

  return (
    <SafeAreaProvider style={styles.safeArea}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <View style={styles.appShell}>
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
            </View>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  appShell: {
    flex: 1,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    backgroundColor: colors.neutral[1000],
  },
});
