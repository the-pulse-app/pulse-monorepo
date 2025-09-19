import React, { useState } from 'react';
import { Alert, StyleSheet, View, AppState } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../ui/Button';
import { Input } from '../ui/Input';
import { colors, Text } from '../../design-system';

// Tells Supabase Auth to continuously refresh the session automatically if
// the app is in the foreground. When this is added, you will continue to receive
// `onAuthStateChange` events with the `TOKEN_REFRESHED` or `SIGNED_OUT` event
// if the user's session is terminated. This should only be registered once.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const { resetPassword } = useAuth();

  async function signInWithEmail() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      Alert.alert('Sign In Error', error.message);
    }
    setLoading(false);
  }

  async function signUpWithEmail() {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (error) {
      Alert.alert('Sign Up Error', error.message);
    } else if (data.user && !data.session) {
      Alert.alert(
        'Check your email!',
        'Please check your email and click the confirmation link to complete your registration.',
      );
    }
    setLoading(false);
  }

  async function handleForgotPassword() {
    if (!email) {
      Alert.alert(
        'Email Required',
        'Please enter your email address to reset your password.',
      );
      return;
    }

    setLoading(true);
    const { error } = await resetPassword(email);

    if (error) {
      Alert.alert('Reset Password Error', error.message);
    } else {
      Alert.alert(
        'Check your email!',
        'We sent you a password reset link. Please check your email and follow the instructions.',
      );
      setIsForgotPassword(false);
    }
    setLoading(false);
  }

  const handleSubmit = () => {
    if (isForgotPassword) {
      handleForgotPassword();
    } else if (isSignUp) {
      signUpWithEmail();
    } else {
      signInWithEmail();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="h1" color="inverse" style={styles.title}>
          Welcome to Pulse
        </Text>
        <Text variant="body1" color="inverse" style={styles.subtitle}>
          {isForgotPassword
            ? 'Reset your password'
            : isSignUp
              ? 'Create your account'
              : 'Sign in to continue'}
        </Text>
      </View>

      <View style={styles.form}>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email address"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {!isForgotPassword && (
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            autoCapitalize="none"
          />
        )}

        <View style={[styles.verticallySpaced, styles.mt20]}>
          <Button
            title={
              loading
                ? isForgotPassword
                  ? 'Sending reset link...'
                  : isSignUp
                    ? 'Creating account...'
                    : 'Signing in...'
                : isForgotPassword
                  ? 'Send Reset Link'
                  : isSignUp
                    ? 'Create Account'
                    : 'Sign In'
            }
            disabled={loading || !email || (!isForgotPassword && !password)}
            onPress={handleSubmit}
          />
        </View>

        {!isForgotPassword && (
          <View style={styles.switchMode}>
            <Text variant="body1" color="inverse" style={styles.switchText}>
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            </Text>
            <Button
              title={isSignUp ? 'Sign In' : 'Sign Up'}
              variant="ghost"
              onPress={() => setIsSignUp(!isSignUp)}
              disabled={loading}
            />
          </View>
        )}

        {!isSignUp && !isForgotPassword && (
          <View style={styles.forgotPassword}>
            <Button
              title="Reset Password"
              variant="outline"
              onPress={() => setIsForgotPassword(true)}
              disabled={loading}
            />
          </View>
        )}

        {isForgotPassword && (
          <View style={styles.backToSignIn}>
            <Button
              title="Back to Sign In"
              variant="ghost"
              onPress={() => {
                setIsForgotPassword(false);
                setPassword('');
              }}
              disabled={loading}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: colors.neutral[1000],
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    opacity: 0.7,
  },
  form: {
    width: '100%',
  },
  verticallySpaced: {
    paddingTop: 4,
    paddingBottom: 4,
    alignSelf: 'stretch',
  },
  mt20: {
    marginTop: 20,
  },
  switchMode: {
    marginTop: 24,
    alignItems: 'center',
  },
  switchText: {
    marginBottom: 8,
    opacity: 0.7,
  },
  forgotPassword: {
    marginTop: 16,
    alignItems: 'center',
  },
  backToSignIn: {
    marginTop: 16,
    alignItems: 'center',
  },
});
