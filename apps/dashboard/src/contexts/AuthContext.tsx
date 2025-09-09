import { createContext, useContext, useEffect, useState } from 'react';
import {
  useAuthControllerEmailSignIn,
  useAuthControllerSignInWithGoogle,
  useProfileAdminControllerGetProfileByUserId,
} from '@pulse/api-client/react';
import { createClient } from '@supabase/supabase-js';

interface User {
  id: string;
  email: string;
  userType: 'admin' | 'organizer' | 'ambassador' | 'customer';
  appUserId: string;
}

interface AuthContextType {
  user: User | null;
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
  const [user, setUser] = useState<unknown | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize API hooks
  const emailSigninMutation = useAuthControllerEmailSignIn();
  const getProfileByUserIdQuery =
    useProfileAdminControllerGetProfileByUserId('');

  // const googleSigninMutation = useAuthControllerSignInWithGoogle();

  useEffect(() => {
    // Check if user is logged in on mount
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      const supabase = createClient(
        import.meta.env.VITE_SUPABASE_URL!,
        import.meta.env.VITE_SUPABASE_ANON_KEY!,
      );
      const { data, error } = await supabase.auth.getUser(token);

      if (error) {
        console.error('Auth check failed:', error);
        // localStorage.removeItem('access_token');
        setLoading(false);
        return;
      }

      const profile = await getProfileByUserIdQuery;
      console.log('🚀 ~ checkAuthStatus ~ profile:', profile);
      if (data.user) {
        setUser(data.user);
      } else {
        // localStorage.removeItem('access_token');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      // localStorage.removeItem('access_token');
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string) => {
    try {
      // const supabase = createClient(
      //   import.meta.env.VITE_SUPABASE_URL!,
      //   import.meta.env.VITE_SUPABASE_ANON_KEY!,
      // );
      // await supabase.auth.signInWithOtp({
      //   email,
      //   options: { emailRedirectTo: 'http://localhost:5173/auth/callback' },
      // });
      const result = await emailSigninMutation.mutate({
        data: {
          email,
        },
      });
      console.log('🚀 ~ signIn ~ result:', result);
    } catch (error: any) {
      throw new Error(error?.message || 'Failed to send magic link');
    }
  };

  const signInWithGoogle = async () => {
    try {
      // const result = await googleSigninMutation.refetch();
      // The Google OAuth flow will redirect, so we don't need to handle the response here
    } catch (error: any) {
      throw new Error(error?.message || 'Failed to initiate Google sign in');
    }
  };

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
    loading,
    signIn,
    signInWithGoogle,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
