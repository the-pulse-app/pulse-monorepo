import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { EmailAuthScreen } from '../components';

export default function SignIn() {
  const { mode, redirect } = useLocalSearchParams<{
    mode?: string;
    redirect?: string;
  }>();
  const initialMode = mode === 'sign-up' ? 'sign-up' : 'sign-in';
  const redirectTo =
    typeof redirect === 'string' ? decodeURIComponent(redirect) : undefined;
  const safeRedirect =
    redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;

  return (
    <EmailAuthScreen
      initialMode={initialMode}
      redirectTo={safeRedirect}
    />
  );
}
