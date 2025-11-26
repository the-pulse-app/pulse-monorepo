import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Text, colors, spacing } from '../design-system';
import { useAuth } from '../contexts/AuthContext';

export default function EmailVerification() {
  const router = useRouter();
  const { email: paramEmail, action } = useLocalSearchParams<{
    email?: string;
    action?: string;
  }>();
  const { resendVerification } = useAuth();
  const [loading, setLoading] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    'checking' | 'verified' | 'error' | 'pending'
  >(action === 'signup' ? 'pending' : 'checking');
  const [userEmail, setUserEmail] = useState<string>(paramEmail || '');

  useEffect(() => {
    // Only check verification if we're not in pending state (coming from signup)
    if (verificationStatus !== 'pending') {
      handleEmailVerification();
    }
  }, [verificationStatus]);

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
        'No se encontró dirección de email. Por favor intenta registrarte de nuevo.',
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
          'Email de verificación enviado',
          'Te hemos enviado un nuevo enlace de verificación a tu dirección de email.',
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Falló el reenvío del email de verificación. Por favor intenta de nuevo.',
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
            Verificando email...
          </Text>
          <Text variant="body1" color="muted" style={styles.subtitle}>
            Por favor espera mientras verificamos tu dirección de email.
          </Text>
        </View>
      </View>
    );
  }

  if (verificationStatus === 'pending') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Revisa tu email 📧
          </Text>
          <Text variant="body1" color="muted" style={styles.subtitle}>
            Te enviamos un enlace de verificación a {userEmail}. Haz clic en el enlace de tu email para activar tu cuenta.
          </Text>
        </View>

        <View style={styles.form}>
          <Button
            title={loading ? 'Enviando...' : 'Reenviar email de verificación'}
            disabled={loading}
            onPress={handleResendVerification}
            fullWidth
            style={styles.button}
          />

          <Button
            title="Volver al inicio"
            variant="ghost"
            onPress={() => router.replace('/landing')}
            fullWidth
            style={styles.button}
          />
        </View>
      </View>
    );
  }

  if (verificationStatus === 'verified') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            ¡Email verificado! ✅
          </Text>
          <Text variant="body1" color="muted" style={styles.subtitle}>
            Tu email ha sido verificado exitosamente. Serás redirigido a la app en breve.
          </Text>
        </View>

        <View style={styles.form}>
          <Button
            title="Continuar a la app"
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
          Verificación fallida
        </Text>
        <Text variant="body1" color="muted" style={styles.subtitle}>
          Este enlace de verificación es inválido o ha expirado. Puedes solicitar un nuevo email de verificación o volver a iniciar sesión.
        </Text>
      </View>

      <View style={styles.form}>
        {userEmail && (
          <Button
            title={loading ? 'Enviando...' : 'Reenviar email de verificación'}
            disabled={loading}
            onPress={handleResendVerification}
            fullWidth
            style={styles.button}
          />
        )}

        <Button
          title="Volver a iniciar sesión"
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
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[8],
    justifyContent: 'center',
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
