import React from 'react';
import { View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';

export default function Index() {
  const { session, loading, userProfile, profileLoading } = useAuth();

  React.useEffect(() => {
    if (!loading && !profileLoading && !session) {
      router.replace('/landing' as any);
    }
  }, [loading, profileLoading, session]);

  if (loading || profileLoading) {
    // You can add a loading spinner here
    return <View style={{ flex: 1 }} />;
  }

  // Redirect based on authentication state
  if (session && session.user) {
    // If user is authenticated but has no profile, redirect to onboarding
    if (!userProfile) {
      return <Redirect href="/onboarding" />;
    }
    return <Redirect href="/(tabs)/home" />;
  } else {
    // Show landing page for non-authenticated users (handled by useEffect)
    return <Redirect href="/landing" />;
  }
}
