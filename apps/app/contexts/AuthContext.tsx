import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  getProfileControllerGetMyProfileQueryKey,
  profileControllerGetMyProfile,
} from '@pulse/api-client/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthPromptSheet from '../components/auth/AuthPromptSheet';
import { getAuthRedirectUrls } from '../lib/auth-redirects';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  userProfile: any | null;
  loading: boolean;
  profileLoading: boolean;
  showAuthPrompt: () => void;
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
        console.error('Error fetching initial session:', error);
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

    if (Platform.OS === 'web') {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: oauthRedirect,
        },
      });
      return { error };
    }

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
      return { error: new Error('No se pudo iniciar sesión con Google.') };
    }

    const result = await WebBrowser.openAuthSessionAsync(
      data.url,
      oauthRedirect,
    );

    if (result.type === 'success') {
      return { error: null };
    }

    if (result.type === 'cancel') {
      return { error: new Error('Inicio de sesión con Google cancelado.') };
    }

    return { error: new Error('No se pudo iniciar sesión con Google.') };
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

      console.log('Successfully cleared all user data and signed out');
    } catch (error) {
      console.error('Error during sign out:', error);
      // Still attempt to sign out from Supabase even if cache clearing fails
      await supabase.auth.signOut();
    }
  };

  const showAuthPrompt = () => {
    setIsAuthPromptVisible(true);
  };

  const hideAuthPrompt = () => {
    setIsAuthPromptVisible(false);
  };

  const getGreeting = () => {
    const userName = userProfile?.name;
    return userName ? `Hola ${userName}!` : 'PULSER';
  };

  const value = {
    session,
    user,
    userProfile,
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
      <AuthPromptSheet visible={isAuthPromptVisible} onClose={hideAuthPrompt} />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
