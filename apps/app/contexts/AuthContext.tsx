import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  getProfileControllerGetMyProfileQueryKey,
  profileControllerGetMyProfile,
} from '@pulse/api-client/react';
import type { ProfileSerializer } from '@pulse/api-client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthPromptSheet from '../components/auth/AuthPromptSheet';
import { getAuthRedirectUrls } from '../lib/auth-redirects';

WebBrowser.maybeCompleteAuthSession();

const PENDING_AUTH_REDIRECT_KEY = 'pendingAuthRedirect';

const extractOAuthParamsFromUrl = (url: string) => {
  const hashIndex = url.indexOf('#');
  const queryIndex = url.indexOf('?');

  const paramString =
    hashIndex !== -1
      ? url.substring(hashIndex + 1)
      : queryIndex !== -1
        ? url.substring(queryIndex + 1)
        : '';

  const params = new URLSearchParams(paramString);

  return {
    code: params.get('code'),
    accessToken: params.get('access_token'),
    refreshToken: params.get('refresh_token'),
    error: params.get('error_description') ?? params.get('error'),
  };
};

const extractRedirectFromUrl = (url: string) => {
  const parsed = Linking.parse(url);
  const redirectParam = parsed.queryParams?.redirect;
  return typeof redirectParam === 'string' ? redirectParam : undefined;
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

interface AuthContextType {
  session: Session | null;
  user: User | null;
  userProfile: ProfileSerializer | null;
  loading: boolean;
  profileLoading: boolean;
  showAuthPrompt: (redirectTo?: string) => void;
  hideAuthPrompt: () => void;
  isAuthPromptVisible: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (
    email: string,
    password: string,
    redirectTo?: string,
  ) => Promise<{ error: any }>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  resendVerification: (
    email: string,
    redirectTo?: string,
  ) => Promise<{ error: any }>;
  signInWithGoogle: (redirectTo?: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  getGreeting: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthPromptVisible, setIsAuthPromptVisible] = useState(false);
  const [authPromptRedirectTo, setAuthPromptRedirectTo] = useState<
    string | undefined
  >(undefined);
  const queryClient = useQueryClient();

  const { data: userProfile, isLoading: profileLoading } = useQuery({
    queryKey: getProfileControllerGetMyProfileQueryKey(),
    queryFn: () => profileControllerGetMyProfile(),
    enabled: !!session?.user, // Only fetch when user is authenticated
  });

  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!isMounted) return;

        setSession(session);
        setUser(session?.user ?? null);
      } catch (error) {
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUp = async (
    email: string,
    password: string,
    redirectTo?: string,
  ) => {
    const redirectUrls = getAuthRedirectUrls();
    const safeRedirect =
      redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;
    const emailRedirectTo = safeRedirect
      ? `${redirectUrls.emailVerification}?redirect=${encodeURIComponent(
          safeRedirect,
        )}`
      : redirectUrls.emailVerification;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
      },
    });

    // Return both the data and error so we can check if email confirmation is needed
    return { data, error };
  };

  const resetPassword = async (email: string) => {
    const redirectUrls = getAuthRedirectUrls();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrls.passwordRecovery,
    });
    return { error };
  };

  const resendVerification = async (email: string, redirectTo?: string) => {
    const redirectUrls = getAuthRedirectUrls();
    const safeRedirect =
      redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;
    const emailRedirectTo = safeRedirect
      ? `${redirectUrls.emailVerification}?redirect=${encodeURIComponent(
          safeRedirect,
        )}`
      : redirectUrls.emailVerification;

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo,
      },
    });
    return { error };
  };

  const signInWithGoogle = async (redirectTo?: string) => {
    const redirectUrls = getAuthRedirectUrls();
    const safeRedirect =
      redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;
    const oauthRedirect = safeRedirect
      ? `${redirectUrls.oauthCallback}?redirect=${encodeURIComponent(
          safeRedirect,
        )}`
      : redirectUrls.oauthCallback;

    if (safeRedirect) {
      await AsyncStorage.setItem(PENDING_AUTH_REDIRECT_KEY, safeRedirect);
    } else {
      await AsyncStorage.removeItem(PENDING_AUTH_REDIRECT_KEY);
    }

    if (Platform.OS === 'web') {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: oauthRedirect,
        },
      });
      return { error };
    }

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: oauthRedirect,
          skipBrowserRedirect: true,
        },
      });

      if (error) {
        return { error };
      }

      if (!data?.url) {
        const message = 'No se pudo iniciar sesión con Google.';
        return { error: new Error(message) };
      }

      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        oauthRedirect,
      );

      if (result.type === 'cancel') {
        const message = 'Inicio de sesión con Google cancelado.';
        return { error: new Error(message) };
      }

      if (result.type !== 'success') {
        const message = 'No se pudo iniciar sesión con Google.';
        return { error: new Error(message) };
      }

      const callbackUrl = result.url ?? (await Linking.getInitialURL());
      if (!callbackUrl) {
        const message = 'No se pudieron procesar las credenciales de Google.';
        return { error: new Error(message) };
      }

      const {
        code,
        accessToken,
        refreshToken,
        error: oauthError,
      } = extractOAuthParamsFromUrl(callbackUrl);

      if (oauthError) {
        return { error: new Error('No se pudo iniciar sesión con Google.') };
      }

      if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);

        if (!exchangeError) {
          const redirectParam = extractRedirectFromUrl(callbackUrl);
          const safeCallbackRedirect =
            redirectParam && redirectParam.startsWith('/')
              ? redirectParam
              : undefined;
          const destination = await getPostAuthRedirect(
            safeCallbackRedirect ?? safeRedirect,
          );
          await AsyncStorage.removeItem(PENDING_AUTH_REDIRECT_KEY);
          router.replace(destination as any);
        }

        return { error: exchangeError ?? null };
      }

      if (!accessToken || !refreshToken) {
        const message = 'No se pudieron procesar las credenciales de Google.';
        return { error: new Error(message) };
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (!sessionError) {
        const redirectParam = extractRedirectFromUrl(callbackUrl);
        const safeCallbackRedirect =
          redirectParam && redirectParam.startsWith('/')
            ? redirectParam
            : undefined;
        const destination = await getPostAuthRedirect(
          safeCallbackRedirect ?? safeRedirect,
        );
        await AsyncStorage.removeItem(PENDING_AUTH_REDIRECT_KEY);
        router.replace(destination as any);
      }

      return { error: sessionError ?? null };
    } catch (error: any) {
      const message = error?.message ?? 'No se pudo iniciar sesión con Google.';
      return { error };
    }
  };
  const signOut = async () => {
    try {
      // Clear React Query cache
      queryClient.clear();

      // Clear AsyncStorage data
      await Promise.all([
        AsyncStorage.removeItem('userProfile'),
        AsyncStorage.removeItem('checkoutData'),
        // Add any other AsyncStorage keys used in the app
      ]);

      // Sign out from Supabase (this will clear session and trigger auth state change)
      await supabase.auth.signOut();
    } catch (error) {
      // Still attempt to sign out from Supabase even if cache clearing fails
      await supabase.auth.signOut();
    }
  };

  const showAuthPrompt = (redirectTo?: string) => {
    setAuthPromptRedirectTo(
      redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined,
    );
    setIsAuthPromptVisible(true);
  };

  const hideAuthPrompt = () => {
    setIsAuthPromptVisible(false);
    setAuthPromptRedirectTo(undefined);
  };

  const getGreeting = () => {
    const userName = userProfile?.name;
    return userName ? `Hola ${userName}!` : 'PULSER';
  };

  const value = {
    session,
    user,
    userProfile: userProfile ?? null,
    loading,
    profileLoading,
    showAuthPrompt,
    hideAuthPrompt,
    isAuthPromptVisible,
    signIn,
    signUp,
    resetPassword,
    resendVerification,
    signInWithGoogle,
    signOut,
    getGreeting,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthPromptSheet
        visible={isAuthPromptVisible}
        onClose={hideAuthPrompt}
        redirectTo={authPromptRedirectTo}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('`useAuth` tiene que usarse dentro de un `AuthProvider`');
  }
  return context;
}
