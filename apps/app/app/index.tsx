import React from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import AppBootScreen from '../components/layout/AppBootScreen';

export default function Index() {
  const { loading, profileLoading } = useAuth();
  const isReady = !loading && !profileLoading;

  return (
    <>
      <AppBootScreen visible={!isReady} />
      {isReady && <Redirect href="/(tabs)/home" />}
    </>
  );
}
