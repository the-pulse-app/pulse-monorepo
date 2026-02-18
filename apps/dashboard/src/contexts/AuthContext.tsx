import { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { AuthService } from '../lib/auth';

interface AuthContextType {
  user: User | null;
  session: Session | null;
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
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize auth state
    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = AuthService.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        setError(null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const initializeAuth = async () => {
    try {
      setError(null);
      const session = await AuthService.getSession();
      setSession(session);
      setUser(session?.user ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err
          : new Error('No se pudo inicializar la autenticación'),
      );
      setSession(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string) => {
    try {
      await AuthService.sendMagicLink(email);
    } catch (error: any) {
      throw new Error(error?.message || 'No se pudo enviar el enlace mágico');
    }
  };

  const signInWithGoogle = async () => {
    try {
      await AuthService.signInWithGoogle();
    } catch (error: any) {
      throw new Error(
        error?.message || 'No se pudo iniciar sesión con Google',
      );
    }
  };

  const signOut = async () => {
    try {
      await AuthService.signOut();
    } catch (error: any) {
      throw new Error(error?.message || 'No se pudo cerrar sesión');
    }
  };

  const value = {
    user,
    session,
    error,
    loading,
    signIn,
    signInWithGoogle,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
