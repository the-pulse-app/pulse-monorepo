import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  getProfileControllerGetMyProfileQueryKey,
  profileControllerGetMyProfile,
} from '@pulse/api-client/react';
import { useQuery } from '@tanstack/react-query';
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
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  resendVerification: (email: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthPromptVisible, setIsAuthPromptVisible] = useState(false);

  const { data: userProfile, isLoading: profileLoading } = useQuery({
    queryKey: getProfileControllerGetMyProfileQueryKey(),
    queryFn: () => profileControllerGetMyProfile(),
    enabled: !!session?.user, // Only fetch when user is authenticated
  });

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [userProfile]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUp = async (email: string, password: string) => {
    console.log('SignUp attempt with:', { email, passwordLength: password.length });
    const redirectUrls = getAuthRedirectUrls();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrls.emailVerification,
      },
    });
    console.log('SignUp response:', { data, error });
    return { error };
  };

  const resetPassword = async (email: string) => {
    const redirectUrls = getAuthRedirectUrls();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrls.passwordRecovery,
    });
    return { error };
  };

  const resendVerification = async (email: string) => {
    const redirectUrls = getAuthRedirectUrls();

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: redirectUrls.emailVerification,
      },
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const showAuthPrompt = () => {
    setIsAuthPromptVisible(true);
  };

  const hideAuthPrompt = () => {
    setIsAuthPromptVisible(false);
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
    signOut,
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
