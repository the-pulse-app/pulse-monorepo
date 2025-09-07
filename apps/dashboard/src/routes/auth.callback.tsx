import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

function AuthCallback() {
  const navigate = useNavigate();
  const { loading } = useAuth();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Get the token from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        const error = urlParams.get('error');
        const errorDescription = urlParams.get('error_description');

        if (error) {
          console.error('Auth error:', error, errorDescription);
          // Redirect to landing with error
          navigate({ 
            to: '/landing', 
            search: { error: errorDescription || error } 
          });
          return;
        }

        if (token) {
          // Store the token in localStorage
          localStorage.setItem('access_token', token);
          
          // Redirect to dashboard root - the auth context will handle user state
          navigate({ to: '/' });
        } else {
          // No token found, redirect to landing
          navigate({ to: '/landing' });
        }
      } catch (error) {
        console.error('Error handling auth callback:', error);
        navigate({ 
          to: '/landing', 
          search: { error: 'Authentication failed' } 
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