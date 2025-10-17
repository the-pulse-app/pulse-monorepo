import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Text, colors, spacing } from '../design-system';
import { useAuth } from '../contexts/AuthContext';

export default function EmailVerification() {
  const router = useRouter();
  const { resendVerification } = useAuth();
  const [loading, setLoading] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    'checking' | 'verified' | 'error'
  >('checking');
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    handleEmailVerification();
  }, []);

  const handleEmailVerification = async () => {
    try {
      // Check if we have access token from URL (web only)
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(
          window.location.hash.substring(1),
        );
        const accessToken = urlParams.get('access_token');
        const refreshToken = urlParams.get('refresh_token');

        if (accessToken && refreshToken) {
          // Set the session with the tokens from URL
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.error('Error setting session:', error);
            setVerificationStatus('error');
            return;
          }

          if (data.user) {
            setUserEmail(data.user.email || '');
            setVerificationStatus('verified');

            // Redirect to main app after successful verification
            setTimeout(() => {
              router.replace('/');
            }, 3000);
          }
        } else {
          setVerificationStatus('error');
        }
      } else {
        // For mobile, check current session
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          setUserEmail(session.user.email || '');
          setVerificationStatus('verified');
          setTimeout(() => {
            router.replace('/');
          }, 3000);
        } else {
          setVerificationStatus('error');
        }
      }
    } catch (error) {
      console.error('Email verification error:', error);
      setVerificationStatus('error');
    }
  };

  const handleResendVerification = async () => {
    if (!userEmail) {
      Alert.alert(
        'Error',
        'No email address found. Please try signing up again.',
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await resendVerification(userEmail);

      if (error) {
        Alert.alert('Error', error.message);
      } else {
        Alert.alert(
          'Verification Email Sent',
          "We've sent a new verification link to your email address.",
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to resend verification email. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoToSignIn = () => {
    router.replace('/sign-in');
  };

  if (verificationStatus === 'checking') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Verifying Email...
          </Text>
          <Text variant="body1" color="muted" style={styles.subtitle}>
            Please wait while we verify your email address.
          </Text>
        </View>
      </View>
    );
  }

  if (verificationStatus === 'verified') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Email Verified! ✅
          </Text>
          <Text variant="body1" color="muted" style={styles.subtitle}>
            Your email has been successfully verified. You'll be redirected to
            the app shortly.
          </Text>
        </View>

        <View style={styles.form}>
          <Button
            title="Continue to App"
            onPress={() => router.replace('/')}
            fullWidth
          />
        </View>
      </View>
    );
  }

  // Error state
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="h1" color="inverse" style={styles.title}>
          Verification Failed
        </Text>
        <Text variant="body1" color="muted" style={styles.subtitle}>
          This verification link is invalid or has expired. You can request a
          new verification email or go back to sign in.
        </Text>
      </View>

      <View style={styles.form}>
        {userEmail && (
          <Button
            title={loading ? 'Sending...' : 'Resend Verification Email'}
            disabled={loading}
            onPress={handleResendVerification}
            fullWidth
            style={styles.button}
          />
        )}

        <Button
          title="Back to Sign In"
          variant="ghost"
          onPress={handleGoToSignIn}
          fullWidth
          style={styles.button}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
    padding: spacing[6],
    justifyContent: 'center',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing[3],
  },
  subtitle: {
    textAlign: 'center',
    lineHeight: 24,
  },
  form: {
    width: '100%',
    gap: spacing[4],
  },
  button: {
    marginTop: spacing[2],
  },
});
