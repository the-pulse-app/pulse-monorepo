import { createRootRoute, Outlet, useNavigate } from '@tanstack/react-router';
import { Layout } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import React, { useEffect, Suspense } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

// Conditionally import devtools only in development
const TanStackRouterDevtools = import.meta.env.DEV
  ? React.lazy(() =>
      import('@tanstack/router-devtools').then((res) => ({
        default: res.TanStackRouterDevtools,
      })),
    )
  : () => null;

function RootComponent() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user && window.location.pathname !== '/landing') {
        navigate({ to: '/landing' });
      } else if (user && window.location.pathname === '/landing') {
        navigate({ to: '/' });
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark bg-background">
        <LoadingSpinner fullScreen />
      </div>
    );
  }

  // Show landing page without layout for unauthenticated users
  if (!user && window.location.pathname === '/landing') {
    return (
      <>
        <Outlet />
        {import.meta.env.DEV && (
          <Suspense fallback={null}>
            <TanStackRouterDevtools />
          </Suspense>
        )}
      </>
    );
  }

  // Show dashboard layout for authenticated users
  return (
    <Layout>
      <Outlet />
      {import.meta.env.DEV && (
        <Suspense fallback={null}>
          <TanStackRouterDevtools />
        </Suspense>
      )}
    </Layout>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
});
