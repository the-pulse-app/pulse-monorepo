import React from 'react';
import { Redirect, router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import AppBootScreen from '../components/layout/AppBootScreen';

export default function Index() {
  const { session, loading, profileLoading } = useAuth();
  const isReady = !loading && !profileLoading;

  React.useEffect(() => {
    if (isReady && !session) {
      router.replace('/landing' as any);
    }
  }, [isReady, session]);

  return (
    <>
      <AppBootScreen visible={!isReady} />
      {isReady && session && session.user && <Redirect href="/(tabs)/home" />}
    </>
  );
}
