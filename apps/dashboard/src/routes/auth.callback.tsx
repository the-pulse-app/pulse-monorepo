import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSpinner } from '../components/ui/loading-spinner';

import { getPulseAPI } from '@pulse/api-client';

function AuthCallback() {
  const navigate = useNavigate();
  const { loading, setUser } = useAuth();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.debug(
          'AuthCallback: window.location.href:',
          window.location.href,
        );

        const urlParams = new URLSearchParams(window.location.search);
        const access_token = urlParams.get('access_token');
        const refresh_token = urlParams.get('refresh_token');
        const expires_in = urlParams.get('expires_in');
        const error = urlParams.get('error');
        const errorDescription = urlParams.get('error_description');

        if (error) {
          console.error('Auth error:', error, errorDescription);
          navigate({
            to: '/landing',
            search: { error: errorDescription || error },
          });
          return;
        }

        if (access_token && refresh_token && expires_in) {
          localStorage.setItem('access_token', access_token);
          localStorage.setItem('refresh_token', refresh_token);
          localStorage.setItem('expires_in', expires_in);

          const user = await getPulseAPI().authControllerGetUser();
          if (user.error) {
            console.error('Error getting user:', user.error);
            navigate({
              to: '/landing',
              search: { error: user.error },
            });
          }

          if (user) {
            setUser(user);
          }

          navigate({ to: '/landing' });
          return;
        }
      } catch (error) {
        console.error('Error handling auth callback:', error);
        navigate({
          to: '/landing',
          search: { error: 'Authentication failed' },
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
      text="Completing sign in... Please wait while we authenticate you."
    />
  );
}

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallback,
});
