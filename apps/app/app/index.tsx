import React from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';

export default function Index() {
  const { session, loading } = useAuth();

  if (loading) {
    // You can add a loading spinner here
    return <View style={{ flex: 1 }} />;
  }

  // Redirect based on authentication state
  if (session && session.user) {
    return <Redirect href="/(tabs)/home" />;
  } else {
    return <Redirect href="/sign-in" />;
  }
}
