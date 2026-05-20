import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Alert, Image, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Text, colors, spacing, borderRadius } from '../design-system';
import { useAuth } from '../contexts/AuthContext';

export default function EmailVerification() {
  const router = useRouter();
  const {
    email: paramEmail,
    action,
    redirect,
  } = useLocalSearchParams<{
    email?: string;
    action?: string;
    redirect?: string;
  }>();
  const { resendVerification } = useAuth();
  const [loading, setLoading] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    'checking' | 'verified' | 'error' | 'pending'
  >(action === 'signup' ? 'pending' : 'checking');
  const [userEmail, setUserEmail] = useState<string>(paramEmail || '');

  // Extract redirect from hash fragment if present (Supabase callback URLs)
  const getRedirectFromHash = useCallback(() => {
    if (typeof window === 'undefined') return undefined;

    const hash = window.location.hash.substring(1);
    if (!hash) return undefined;

    // Parse hash fragment - redirect might be embedded in type parameter like: type=signup?redirect=...
    const hashParams = new URLSearchParams(hash);

    // Check for redirect parameter directly in hash
    const directRedirect = hashParams.get('redirect');
    if (directRedirect) {
      return decodeURIComponent(directRedirect);
    }

    // Check if redirect is embedded in type parameter (e.g., type=signup?redirect=...)
    const typeParam = hashParams.get('type');
    if (typeParam && typeParam.includes('?')) {
      const [, queryString] = typeParam.split('?');
      const queryParams = new URLSearchParams(queryString);
      const embeddedRedirect = queryParams.get('redirect');
      if (embeddedRedirect) {
        return decodeURIComponent(embeddedRedirect);
      }
    }

    return undefined;
  }, []);

  const hashRedirect = getRedirectFromHash();
  const redirectTo =
    typeof redirect === 'string' ? decodeURIComponent(redirect) : hashRedirect;
  const safeRedirect =
    redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;

  const handleEmailVerification = useCallback(async () => {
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
            const email = data.user.email || '';
            setUserEmail(email);
            setVerificationStatus('verified');

            // Redirect to main app after successful verification
            setTimeout(() => {
              const nextRoute = safeRedirect
                ? `/onboarding?redirect=${encodeURIComponent(safeRedirect)}`
                : '/';
              router.replace(nextRoute as any);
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
            const nextRoute = safeRedirect
              ? `/onboarding?redirect=${encodeURIComponent(safeRedirect)}`
              : '/';
            router.replace(nextRoute as any);
          }, 3000);
        } else {
          setVerificationStatus('error');
        }
      }
    } catch (error) {
      console.error('Email verification error:', error);
      setVerificationStatus('error');
    }
  }, [safeRedirect, router]);

  useEffect(() => {
    // Only check verification if we're not in pending state (coming from signup)
    if (verificationStatus !== 'pending') {
      handleEmailVerification();
    }
  }, [verificationStatus, handleEmailVerification]);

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
      const { error } = await resendVerification(userEmail, safeRedirect);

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
    const redirectParam = safeRedirect
      ? `?redirect=${encodeURIComponent(safeRedirect)}`
      : '';
    router.replace(`/sign-in${redirectParam}` as any);
  };

  if (verificationStatus === 'checking') {
    return (
      <View style={styles.safeArea}>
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
              Verificando email...
            </Text>
            <Text variant="body2" color="muted" style={styles.subtitle}>
              Por favor espera mientras verificamos tu dirección de email.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (verificationStatus === 'pending') {
    return (
      <View style={styles.safeArea}>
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
              Revisa tu email 📧
            </Text>
            <Text variant="body2" color="muted" style={styles.subtitle}>
              Te enviamos un enlace de verificación a {userEmail}. Haz clic en
              el enlace de tu email para activar tu cuenta.
            </Text>

            <View style={styles.form}>
              <Button
                title={
                  loading ? 'Enviando...' : 'Reenviar email de verificación'
                }
                disabled={loading}
                onPress={handleResendVerification}
                fullWidth
                variant="primary"
              />

              <Button
                title="Volver al inicio"
                variant="inverted"
                onPress={() => router.replace('/(tabs)/home')}
                fullWidth
              />
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (verificationStatus === 'verified') {
    return (
      <View style={styles.safeArea}>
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
              ¡Email verificado! ✅
            </Text>
            <Text variant="body2" color="muted" style={styles.subtitle}>
              Tu email ha sido verificado exitosamente. Serás redirigido a la
              app en breve.
            </Text>

            <View style={styles.form}>
              <Button
                title="Continuar a la app"
                onPress={() => {
                  const nextRoute = safeRedirect
                    ? `/onboarding?redirect=${encodeURIComponent(safeRedirect)}`
                    : '/';
                  router.replace(nextRoute as any);
                }}
                fullWidth
                variant="inverted"
              />
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // Error state
  return (
    <View style={styles.safeArea}>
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
            Verificación fallida
          </Text>
          <Text variant="body2" color="muted" style={styles.subtitle}>
            Este enlace de verificación es inválido o ha expirado. Puedes
            solicitar un nuevo email de verificación o volver a iniciar sesión.
          </Text>

          <View style={styles.form}>
            {userEmail && (
              <Button
                title={
                  loading ? 'Enviando...' : 'Reenviar email de verificación'
                }
                disabled={loading}
                onPress={handleResendVerification}
                fullWidth
                variant="invertedOutline"
              />
            )}

            <Button
              title="Volver a iniciar sesión"
              variant="inverted"
              onPress={handleGoToSignIn}
              fullWidth
            />
          </View>
        </View>
      </ScrollView>
    </View>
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
    height: '70%',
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
  card: {
    transform: [
      {
        translateY: -spacing[6],
      },
    ],
    backgroundColor: colors.neutral[0],
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[8],
  },
  title: {
    textAlign: 'left',
    marginBottom: spacing[1],
  },
  subtitle: {
    textAlign: 'left',
    marginBottom: spacing[4],
  },
  form: {
    width: '100%',
    gap: spacing[2],
  },
});
