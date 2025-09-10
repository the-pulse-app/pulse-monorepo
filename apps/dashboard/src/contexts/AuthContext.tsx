import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { useAuthControllerEmailSignIn } from '@pulse/api-client/react';
import { getPulseAPI } from '@pulse/api-client';

interface AuthContextType {
  user: User | null;
  error: Error | null;
  loading: boolean;
  signIn: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<Omit<User, 'aud'> | null>(null);
  console.log('🚀 ~ AuthProvider ~ user:', user);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize API hooks
  const emailSigninMutation = useAuthControllerEmailSignIn();

  useEffect(() => {
    // Check if user is logged in on mount
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setError(null);
      const token = localStorage.getItem('access_token');
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      const response = await getPulseAPI().authControllerGetUser();
      console.log('🚀 ~ checkAuthStatus ~ user:', response);

      if (response.error) {
        setError(
          new Error(
            typeof response.error === 'string'
              ? response.error
              : 'Authentication failed',
          ),
        );
        localStorage.removeItem('access_token');
        setUser(null);
        return;
      }

      if (response) {
        setUser({ ...response, user_metadata: {}, app_metadata: {} } as Omit<
          User,
          'aud'
        >);
      } else {
        setError(new Error('Invalid user data received'));
        localStorage.removeItem('access_token');
        setUser(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error('Failed to check auth status'),
      );
      localStorage.removeItem('access_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string) => {
    try {
      await emailSigninMutation.mutate({
        data: {
          email,
        },
      });
    } catch (error: any) {
      throw new Error(error?.message || 'Failed to send magic link');
    }
  };

  // const signInWithGoogle = async () => {
  //   try {
  //     // const result = await googleSigninMutation.refetch();
  //     // The Google OAuth flow will redirect, so we don't need to handle the response here
  //   } catch (error: any) {
  //     throw new Error(error?.message || 'Failed to initiate Google sign in');
  //   }
  // };

  const signOut = async () => {
    localStorage.removeItem('access_token');
    setUser(null);
    // Optionally call your API's logout endpoint
    try {
      const apiUrl = 'http://localhost:3000';
      await fetch(`${apiUrl}/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
    } catch (error) {
      console.error('Logout API call failed:', error);
    }
  };

  const value = {
    user,
    error,
    loading,
    signIn,
    signInWithGoogle: async () => {
      return;
    },
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
