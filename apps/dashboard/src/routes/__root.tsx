import { createRootRoute, Outlet, useNavigate } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { Layout } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';

function RootComponent() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  console.log('🚀 ~ RootComponent ~ user:', user);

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
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show landing page without layout for unauthenticated users
  if (!user && window.location.pathname === '/landing') {
    return (
      <>
        <Outlet />
        <TanStackRouterDevtools />
      </>
    );
  }

  // Show dashboard layout for authenticated users
  return (
    <Layout>
      <Outlet />
      <TanStackRouterDevtools />
    </Layout>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
});
