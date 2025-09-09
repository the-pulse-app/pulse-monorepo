import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

function AuthCallback() {
  const navigate = useNavigate();
  const { loading } = useAuth();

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
        const isOnboarding = urlParams.get('isOnboarding');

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

          navigate({ to: isOnboarding ? '/onboarding' : '/activities' });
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
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold mb-2">Completing sign in...</h2>
        <p className="text-gray-600">Please wait while we authenticate you.</p>
      </div>
    </div>
  );
}

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallback,
});
