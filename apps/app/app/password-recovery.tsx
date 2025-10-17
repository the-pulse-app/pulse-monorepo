import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { colors, spacing, Text } from '../design-system';
import { useSnackbar } from '../design-system/components/SnackbarProvider';

export default function PasswordRecovery() {
  const router = useRouter();
  const { showSuccess, showError } = useSnackbar();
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
      showError('Por favor, completa ambos campos de contraseña.');
      return;
    }

    if (password !== confirmPassword) {
      showError('Las contraseñas no coinciden.');
      return;
    }

    if (password.length < 6) {
      showError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (!error) {
        showSuccess('Tu contraseña ha sido actualizada correctamente.');
        setTimeout(() => {
          router.replace('/');
        }, 1500);
        return;
      }
      if (error) {
        showError(error.message);
        return;
      }
    } catch (error) {
      showError('Ocurrió un error inesperado. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (!accessToken) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.safeArea}
      >
        <View style={styles.inner}>
          <View style={styles.header}>
            <Text variant="h1" color="inverse" style={styles.title}>
              Enlace Inválido
            </Text>
            <Text variant="body1" color="muted" style={styles.subtitle}>
              Este enlace de restablecimiento es inválido o ha expirado. Por
              favor, solicita uno nuevo.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.safeArea}
    >
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Restablece tu contraseña
          </Text>
          <Text variant="body1" color="muted" style={styles.subtitle}>
            Ingresa tu nueva contraseña
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.fields}>
            <Input
              label="Nueva contraseña"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
              labelColor={colors.neutral[0]}
              placeholderTextColor={colors.neutral[500]}
            />

            <Input
              label="Confirmar contraseña"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
              labelColor={colors.neutral[0]}
              placeholderTextColor={colors.neutral[500]}
            />
          </View>

          <Button
            title={
              loading ? 'Actualizando contraseña...' : 'Actualizar contraseña'
            }
            disabled={loading || !password || !confirmPassword}
            onPress={handlePasswordReset}
            fullWidth
            style={styles.primaryButton}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing[6],
  },
  header: {
    marginBottom: spacing[6],
    gap: spacing[2],
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    gap: spacing[5],
  },
  fields: {
    gap: spacing[4],
  },
  input: {
    backgroundColor: colors.neutral[1000],
    borderColor: colors.neutral[1000],
    borderWidth: 1,
    color: colors.neutral[0],
  },
  primaryButton: {
    marginTop: spacing[1],
  },
});
