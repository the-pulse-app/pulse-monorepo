import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Text } from '../design-system';

export default function PasswordRecoveryPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    // Check if we have access token from URL (web only)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.hash.substring(1));
      const token = urlParams.get('access_token');
      const refreshToken = urlParams.get('refresh_token');

      if (token && refreshToken) {
        setAccessToken(token);
        // Set the session with the tokens from URL
        supabase.auth.setSession({
          access_token: token,
          refresh_token: refreshToken,
        });
      }
    }
  }, []);

  const handlePasswordReset = async () => {
    if (!password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in both password fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        Alert.alert('Error', error.message);
      } else {
        Alert.alert(
          'Success!',
          'Your password has been updated successfully. You can now sign in with your new password.',
          [
            {
              text: 'OK',
              onPress: () => {
                // Redirect to main app or sign in page
                if (typeof window !== 'undefined') {
                  window.location.href = '/';
                }
              },
            },
          ],
        );
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!accessToken) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text variant="h1" style={styles.title}>
            Invalid Reset Link
          </Text>
          <Text variant="body1" style={styles.subtitle}>
            This password reset link is invalid or has expired. Please request a
            new one.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="h1" style={styles.title}>
          Reset Password
        </Text>
        <Text variant="body1" style={styles.subtitle}>
          Enter your new password below
        </Text>
      </View>

      <View style={styles.form}>
        <Input
          label="New Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter new password"
          secureTextEntry
          autoCapitalize="none"
        />

        <Input
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirm new password"
          secureTextEntry
          autoCapitalize="none"
        />

        <View style={[styles.verticallySpaced, styles.mt20]}>
          <Button
            title={loading ? 'Updating password...' : 'Update Password'}
            disabled={loading || !password || !confirmPassword}
            onPress={handlePasswordReset}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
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
    textAlign: 'center',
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
});
