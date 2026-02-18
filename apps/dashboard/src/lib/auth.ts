import { supabase } from './supabase';

export class AuthService {
  // Send magic link for email authentication
  static async sendMagicLink(email: string) {
    const redirectTo = `${window.location.origin}/auth/callback`;

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectTo,
      },
    });

    if (error) {
      throw new Error(`No se pudo enviar el enlace mágico: ${error.message}`);
    }

    return { success: true };
  }

  // Google OAuth sign in
  static async signInWithGoogle() {
    const redirectTo = `${window.location.origin}/auth/callback`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo,
      },
    });

    if (error) {
      throw new Error(
        `No se pudo iniciar sesión con Google: ${error.message}`,
      );
    }
  }

  // Get current session
  static async getSession() {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) {
      throw new Error(`No se pudo obtener la sesión: ${error.message}`);
    }

    return session;
  }

  // Get current user
  static async getUser() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      throw new Error(`No se pudo obtener el usuario: ${error.message}`);
    }

    return user;
  }

  // Sign out
  static async signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(`No se pudo cerrar sesión: ${error.message}`);
    }
  }

  // Listen to auth state changes
  static onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  }
}
