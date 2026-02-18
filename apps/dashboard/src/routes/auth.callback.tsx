import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSpinner } from '../components/ui/loading-spinner';
import { supabase } from '../lib/supabase';

function AuthCallback() {
  const navigate = useNavigate();
  const { loading } = useAuth();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Check for errors in query params first
        const urlParams = new URLSearchParams(window.location.search);
        const error = urlParams.get('error');
        const errorDescription = urlParams.get('error_description');
        const authCode = urlParams.get('code');

        if (error) {
          navigate({
            to: '/landing',
            search: { error: errorDescription || error },
          });
          return;
        }

        if (authCode) {
          const { data, error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(authCode);

          if (exchangeError) {
            console.error('OAuth exchange error:', exchangeError);
            navigate({
              to: '/landing',
              search: { error: exchangeError.message },
            });
            return;
          }

          if (data.session) {
            navigate({ to: '/landing' });
            return;
          }
        }

        // Check if there are auth tokens in the URL (magic link callback)
        const hashParams = new URLSearchParams(window.location.hash.substr(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        if (accessToken && refreshToken) {
          // Magic link callback - set session
          const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            console.error('Session error:', sessionError);
            navigate({
              to: '/landing',
              search: { error: sessionError.message },
            });
            return;
          }

          if (sessionData.session) {
            // Magic link authentication successful
            navigate({ to: '/landing' });
            return;
          }
        }

        // Fallback: try to get existing session
        const { data, error: authError } = await supabase.auth.getSession();

        if (authError) {
          navigate({
            to: '/landing',
            search: { error: authError.message },
          });
          return;
        }

        if (data.session) {
          // Authentication successful, redirect to dashboard
          navigate({ to: '/landing' });
        } else {
          // No session found, this might be a fresh page load
          // The AuthContext will handle session detection via onAuthStateChange
          // Just redirect to landing and let the context handle it
          navigate({ to: '/landing' });
        }
      } catch (error) {
        console.error('Auth callback error:', error);
        navigate({
          to: '/landing',
          search: { error: 'Falló la autenticación' },
        });
      }
    };

    // Only run if not loading
    if (!loading) {
      handleAuthCallback();
    }
  }, [navigate, loading]);

  // Show loading spinner while processing
  return (
    <LoadingSpinner
      fullScreen
      size="lg"
      text="Completando inicio de sesión... Espera mientras te autenticamos."
    />
  );
}

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallback,
});
