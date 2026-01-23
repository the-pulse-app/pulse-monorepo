import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { colors, spacing, Text, borderRadius } from '../design-system';
import { useSnackbar } from '../design-system/components/SnackbarProvider';

export default function PasswordRecovery() {
  const router = useRouter();
  const { showSuccess, showError } = useSnackbar();
  const params = useLocalSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');

  useEffect(() => {
    const initializeTokens = async () => {
      try {
        let token = null;
        let refreshToken = null;
        let debugData: any = {};

        // Handle web platform
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.hash.substring(1));
          token = urlParams.get('access_token');
          refreshToken = urlParams.get('refresh_token');
          debugData = { platform: 'web', url: window.location.href, hash: window.location.hash };
        }
        // Handle mobile deep links via router params
        else {
          // Get the initial URL that opened the app
          const initialUrl = await Linking.getInitialURL();

          // Try to extract tokens from router params first
          token = params.access_token as string;
          refreshToken = params.refresh_token as string;

          // If no tokens in params, try to extract from the initial URL hash
          if ((!token || !refreshToken) && initialUrl) {
            const hashIndex = initialUrl.indexOf('#');
            if (hashIndex !== -1) {
              const hashParams = new URLSearchParams(initialUrl.substring(hashIndex + 1));
              token = token || hashParams.get('access_token');
              refreshToken = refreshToken || hashParams.get('refresh_token');
            }
          }

          debugData = {
            platform: Platform.OS,
            initialUrl: initialUrl,
            currentUrl: Linking.createURL('/password-recovery'),
            allParams: params,
            access_token: token,
            refresh_token: refreshToken,
            paramsKeys: Object.keys(params),
            paramsCount: Object.keys(params).length,
            hashExtracted: initialUrl?.includes('#') ? 'yes' : 'no',
            hashContent: initialUrl?.includes('#') ? initialUrl.split('#')[1] : 'none',
            timestamp: new Date().toISOString(),
          };
        }

        // Set debug info for non-web platforms or when no token
        if (Platform.OS !== 'web' || !token) {
          setDebugInfo(JSON.stringify(debugData, null, 2));
        }

        if (token && refreshToken) {
          setAccessToken(token);
          // Set the session with the tokens from URL/params
          const { error } = await supabase.auth.setSession({
            access_token: token,
            refresh_token: refreshToken,
          });

          if (error) {
            console.error('Error setting session:', error);
            showError('Error al validar el enlace de recuperación.');
          }
        }
      } catch (error) {
        console.error('Error initializing tokens:', error);
        showError('Error al procesar el enlace de recuperación.');
        if (Platform.OS !== 'web') {
          setDebugInfo(`Error: ${error}\nParams: ${JSON.stringify(params, null, 2)}`);
        }
      }
    };

    initializeTokens();
  }, [params, showError]);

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
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        >
          <View style={styles.heroContainer}>
            <Image
              source={require('../assets/images/auth-hero.png')}
              style={styles.heroImage}
            />
            <View style={styles.heroOverlay} />
          </View>

          <View style={styles.card}>
            <Text variant="h1" color="primary" style={styles.title}>
              Enlace Inválido
            </Text>
            <Text variant="body2" color="muted" style={styles.subtitle}>
              Este enlace de restablecimiento es inválido o ha expirado. Por
              favor, solicita uno nuevo.
            </Text>
            {debugInfo && Platform.OS !== 'web' && (
              <View style={styles.debugContainer}>
                <Text variant="caption" color="muted" style={styles.debugTitle}>
                  Debug Info (Mobile):
                </Text>
                <Text variant="caption" color="muted" style={styles.debugText}>
                  {debugInfo}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.safeArea}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      >
        <View style={styles.heroContainer}>
          <Image
            source={require('../assets/images/auth-hero.png')}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay} />
        </View>

        <View style={styles.card}>
          <Text variant="h1" color="primary" style={styles.title}>
            Restablece tu contraseña
          </Text>
          <Text variant="body2" color="muted" style={styles.subtitle}>
            Ingresa tu nueva contraseña
          </Text>

          <View style={styles.fields}>
            <Input
              label="Nueva contraseña"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
              labelColor={colors.neutral[900]}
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
              labelColor={colors.neutral[900]}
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
            variant="inverted"
            style={styles.primaryButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutral[0],
  },
  scrollContent: {
    height: '100%',
  },
  heroContainer: {
    height: '65%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  title: {
    textAlign: 'left',
    marginBottom: spacing[1],
  },
  subtitle: {
    textAlign: 'left',
    marginBottom: spacing[4],
  },
  card: {
    backgroundColor: colors.neutral[0],
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[16],
  },
  fields: {
    gap: spacing[4],
  },
  input: {
    backgroundColor: colors.neutral[0],
    borderColor: colors.neutral[300],
    borderWidth: 1,
    color: colors.neutral[900],
  },
  primaryButton: {
    marginTop: spacing[1],
  },
  debugContainer: {
    marginTop: spacing[4],
    padding: spacing[3],
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  debugTitle: {
    marginBottom: spacing[2],
    fontWeight: '600',
  },
  debugText: {
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 16,
  },
});
