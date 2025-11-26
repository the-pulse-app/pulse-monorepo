import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { EmailAuthScreen } from '../components';

export default function SignIn() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const initialMode = mode === 'sign-up' ? 'sign-up' : 'sign-in';

  return <EmailAuthScreen initialMode={initialMode} />;
}
