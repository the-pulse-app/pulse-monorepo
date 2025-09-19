import React from 'react';
import { View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initApi } from '@pulse/api-client';
import { ThemeProvider } from './design-system';
import { RootNavigator } from './navigation';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Auth } from './components';
import { PasswordRecoveryPage } from './pages';
import { supabase } from './lib/supabase';

// Create a client
const queryClient = new QueryClient();

// App content component that uses auth context
function AppContent() {
  const { session, loading } = useAuth();
  const [showPasswordRecovery, setShowPasswordRecovery] = React.useState(false);

  // Initialize the API client with dynamic token
  React.useEffect(() => {
    initApi({
      baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
      getToken: () => session?.access_token || null,
    });
  }, [session]);

  // Check for password recovery URL on web
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const pathname = window?.location?.pathname;
      const urlParams = new URLSearchParams(
        window?.location?.hash?.substring(1),
      );
      const accessToken = urlParams.get('access_token');
      const type = urlParams.get('type');

      // Show password recovery if we have recovery tokens or path
      if (
        pathname === '/password-recovery' ||
        (accessToken && type === 'recovery')
      ) {
        setShowPasswordRecovery(true);
      }
    }
  }, []);

  if (loading) {
    // You can add a loading spinner here
    return <View style={{ flex: 1 }} />;
  }

  return (
    <ThemeProvider>
      {showPasswordRecovery ? (
        <PasswordRecoveryPage />
      ) : session && session.user ? (
        <RootNavigator />
      ) : (
        <Auth />
      )}
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}
