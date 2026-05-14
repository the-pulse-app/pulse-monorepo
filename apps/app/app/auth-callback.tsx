import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { profileControllerGetMyProfile } from '@pulse/api-client/react';
import { colors, spacing, Text } from '../design-system';
import Button from '../components/ui/Button';

type AuthStatus = 'loading' | 'error';

const PENDING_AUTH_REDIRECT_KEY = 'pendingAuthRedirect';

const extractTokensFromUrl = (url: string) => {
  const hashIndex = url.indexOf('#');
  const queryIndex = url.indexOf('?');

  if (hashIndex !== -1) {
    const hashParams = new URLSearchParams(url.substring(hashIndex + 1));
    return {
      accessToken: hashParams.get('access_token'),
      refreshToken: hashParams.get('refresh_token'),
    };
  }

  if (queryIndex !== -1) {
    const queryParams = new URLSearchParams(url.substring(queryIndex + 1));
    return {
      accessToken: queryParams.get('access_token'),
      refreshToken: queryParams.get('refresh_token'),
    };
  }

  return { accessToken: null, refreshToken: null };
};

const extractRedirectFromUrl = (url: string) => {
  const hashIndex = url.indexOf('#');
  const queryIndex = url.indexOf('?');

  const queryEndIndex =
    hashIndex !== -1 && queryIndex !== -1 ? hashIndex : undefined;
  const queryString =
    queryIndex !== -1 ? url.substring(queryIndex + 1, queryEndIndex) : '';

  const queryRedirect = queryString
    ? new URLSearchParams(queryString).get('redirect')
    : null;

  if (queryRedirect) {
    return queryRedirect;
  }

  if (hashIndex === -1) {
    return undefined;
  }

  const hashParams = new URLSearchParams(url.substring(hashIndex + 1));
  return hashParams.get('redirect') ?? undefined;
};

const buildOnboardingRedirect = (redirect?: string) => {
  if (!redirect) {
    return '/onboarding';
  }
  return `/onboarding?redirect=${encodeURIComponent(redirect)}`;
};

const getPostAuthRedirect = async (redirect?: string) => {
  const fallbackRedirect = redirect ?? '/home';

  const attemptFetchProfile = async () => {
    try {
      await profileControllerGetMyProfile();
      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  let { error } = await attemptFetchProfile();

  if (error?.response?.status === 401) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    ({ error } = await attemptFetchProfile());
  }

  if (error?.response?.status === 404) {
    return buildOnboardingRedirect(redirect);
  }

  return fallbackRedirect;
};

export default function AuthCallback() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [errorMessage, setErrorMessage] = useState(
    'No pudimos completar el inicio de sesión.',
  );

  useEffect(() => {
    const completeAuth = async () => {
      try {
        let accessToken = params.access_token as string | undefined;
        let refreshToken = params.refresh_token as string | undefined;

        if (!accessToken || !refreshToken) {
          if (Platform.OS === 'web' && typeof window !== 'undefined') {
            const tokens = extractTokensFromUrl(window.location.href);
            accessToken = accessToken ?? tokens.accessToken ?? undefined;
            refreshToken = refreshToken ?? tokens.refreshToken ?? undefined;
          } else {
            const initialUrl = await Linking.getInitialURL();
            if (initialUrl) {
              const tokens = extractTokensFromUrl(initialUrl);
              accessToken = accessToken ?? tokens.accessToken ?? undefined;
              refreshToken = refreshToken ?? tokens.refreshToken ?? undefined;
            }
          }
        }

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) {
            throw error;
          }
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          throw new Error('No se encontró una sesión activa.');
        }

        let redirectParam = params.redirect as string | undefined;

        if (!redirectParam) {
          if (Platform.OS === 'web' && typeof window !== 'undefined') {
            redirectParam = extractRedirectFromUrl(window.location.href);
          } else {
            const initialUrl = await Linking.getInitialURL();
            redirectParam = initialUrl
              ? extractRedirectFromUrl(initialUrl)
              : undefined;
          }
        }

        if (!redirectParam) {
          redirectParam =
            (await AsyncStorage.getItem(PENDING_AUTH_REDIRECT_KEY)) ??
            undefined;
        }

        const safeRedirect =
          redirectParam && redirectParam.startsWith('/')
            ? redirectParam
            : undefined;

        const destination = await getPostAuthRedirect(safeRedirect);
        await AsyncStorage.removeItem(PENDING_AUTH_REDIRECT_KEY);
        router.replace(destination as any);
      } catch (error: any) {
        setErrorMessage(
          error?.message ??
            'No pudimos completar el inicio de sesión. Intenta de nuevo.',
        );
        setStatus('error');
      }
    };

    completeAuth();
  }, [params, router]);

  if (status === 'error') {
    return (
      <View style={styles.container}>
        <Text variant="h2" color="inverse" style={styles.title}>
          Error de autenticación
        </Text>
        <Text variant="body2" color="muted" style={styles.subtitle}>
          {errorMessage}
        </Text>
        <Button
          title="Volver a iniciar sesión"
          onPress={() => router.replace('/sign-in')}
          style={styles.retryButton}
          fullWidth
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.primary[500]} />
      <Text variant="body2" color="muted" style={styles.subtitle}>
        Validando credenciales...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[6],
    backgroundColor: colors.neutral[1000],
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing[3],
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: spacing[6],
  },
  retryButton: {
    marginTop: spacing[2],
  },
});
