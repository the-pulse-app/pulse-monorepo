import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  StyleSheet,
  View,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ScrollView,
  Animated,
  Easing,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, Text } from '../../design-system';
import Button from '../ui/Button';
import { Input } from '../ui/Input';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

const AUTH_MODES = {
  signIn: 'sign-in',
  signUp: 'sign-up',
  reset: 'reset',
} as const;

type AuthMode = (typeof AUTH_MODES)[keyof typeof AUTH_MODES];

interface FeedbackMessage {
  tone: 'success' | 'error';
  text: string;
}

interface PasswordValidation {
  isValid: boolean;
  errors: string[];
}

const validatePassword = (password: string): PasswordValidation => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Mínimo 8 caracteres');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Una letra mayúscula');
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Un carácter especial');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

const titles: Record<AuthMode, string> = {
  'sign-in': 'Bienvenido',
  'sign-up': 'Completa tus datos',
  reset: 'Restablece tu contraseña',
};

const subtitles: Record<AuthMode, string> = {
  'sign-in': 'Ingresa a Pulse con tu cuenta de Google. Rápido y simple.',
  'sign-up': 'Completa tus datos para continuar.',
  reset: 'Te enviaremos un enlace para restablecerla.',
};

interface EmailAuthScreenProps {
  initialMode?: AuthMode;
  redirectTo?: string;
}

export default function EmailAuthScreen({
  initialMode = AUTH_MODES.signIn,
  redirectTo,
}: EmailAuthScreenProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const { signIn, signUp, resetPassword, signInWithGoogle } = useAuth();
  const safeRedirect =
    redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [showEmailForm, setShowEmailForm] = useState(
    initialMode === AUTH_MODES.reset,
  );
  const revealAnim = React.useRef(
    new Animated.Value(initialMode === AUTH_MODES.reset ? 1 : 0),
  ).current;
  const formAnim = React.useRef(new Animated.Value(1)).current;
  const [cardHeight, setCardHeight] = useState(0);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(
    null,
  );
  const [passwordValidation, setPasswordValidation] =
    useState<PasswordValidation>({ isValid: false, errors: [] });

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        supabase.auth.startAutoRefresh();
      } else {
        supabase.auth.stopAutoRefresh();
      }
    });

    supabase.auth.startAutoRefresh();

    return () => {
      supabase.auth.stopAutoRefresh();
      listener.remove();
    };
  }, []);

  useEffect(() => {
    if (mode === AUTH_MODES.signUp && password) {
      setPasswordValidation(validatePassword(password));
    }
  }, [password, mode]);

  useEffect(() => {
    Animated.timing(revealAnim, {
      toValue: showEmailForm ? 1 : 0,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [revealAnim, showEmailForm]);

  useEffect(() => {
    if (!showEmailForm) {
      return;
    }
    formAnim.setValue(0);
    Animated.timing(formAnim, {
      toValue: 1,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [formAnim, mode, showEmailForm]);

  const primaryActionLabel = useMemo(() => {
    if (loading) {
      if (mode === AUTH_MODES.reset) {
        return 'Enviando enlace...';
      }
      return mode === AUTH_MODES.signUp ? 'Creando cuenta...' : 'Ingresando...';
    }

    if (mode === AUTH_MODES.reset) {
      return 'Enviar enlace';
    }

    return mode === AUTH_MODES.signUp ? 'Crear cuenta' : 'Ingresar';
  }, [loading, mode]);

  const canSubmit = useMemo(() => {
    if (!email.trim()) {
      return false;
    }

    if (mode === AUTH_MODES.reset) {
      return true;
    }

    if (!password.trim()) {
      return false;
    }

    if (mode === AUTH_MODES.signUp) {
      return passwordValidation.isValid;
    }

    return true;
  }, [email, password, mode, passwordValidation]);

  const availableHeight = Math.max(
    0,
    windowHeight - insets.top - insets.bottom,
  );
  const targetOffset = Math.max(0, cardHeight - availableHeight);

  const handleSuccessNavigation = () => {
    setPassword('');
    setFeedback(null);
    if (mode === AUTH_MODES.signUp && safeRedirect) {
      // On signup, redirect to onboarding first
      router.replace(
        `/onboarding?redirect=${encodeURIComponent(safeRedirect)}` as any,
      );
      return;
    }
    if (safeRedirect) {
      // On signin, redirect directly to the target route
      router.replace(safeRedirect as any);
      return;
    }
    router.replace('/home' as any);
  };

  const handleGoogleSignIn = async () => {
    if (oauthLoading) {
      return;
    }

    setOauthLoading(true);
    setFeedback(null);

    try {
      const { error } = await signInWithGoogle(safeRedirect);
      if (error) {
        setFeedback({ tone: 'error', text: error.message });
      }
    } catch (error: any) {
      const message =
        error?.message ?? 'Ocurrió un problema inesperado. Intenta de nuevo.';
      setFeedback({ tone: 'error', text: message });
    } finally {
      setOauthLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit || loading || oauthLoading) {
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      if (mode === AUTH_MODES.reset) {
        const { error } = await resetPassword(email.trim());
        if (error) {
          setFeedback({ tone: 'error', text: error.message });
        } else {
          setFeedback({
            tone: 'success',
            text: 'Te enviamos un enlace. Revisa tu correo para continuar.',
          });
          setMode(AUTH_MODES.signIn);
        }
        return;
      }

      // Additional validation for signup
      if (mode === AUTH_MODES.signUp && !passwordValidation.isValid) {
        setFeedback({
          tone: 'error',
          text: 'Por favor, completa los requisitos de la contraseña.',
        });
        return;
      }

      if (mode === AUTH_MODES.signUp) {
        const { data, error } = await signUp(
          email.trim(),
          password.trim(),
          safeRedirect,
        );

        if (error) {
          setFeedback({ tone: 'error', text: error.message });
          return;
        }

        // Check if email confirmation is required
        if (data?.user && !data.session) {
          // // Email confirmation required - redirect to email verification screen
          // setFeedback({
          //   tone: 'success',
          //   text: 'Cuenta creada con éxito. Te enviamos un email de verificación.',
          // });

          // Navigate to email verification screen with user email
          setTimeout(() => {
            const redirectParam = safeRedirect
              ? `&redirect=${encodeURIComponent(safeRedirect)}`
              : '';
            router.replace(
              `/email-verification?email=${encodeURIComponent(
                email.trim(),
              )}&action=signup${redirectParam}` as any,
            );
          }, 500);
        } else if (data?.session) {
          // User is automatically logged in (no email confirmation required)
          setFeedback({
            tone: 'success',
            text: 'Cuenta creada con éxito. ¡Bienvenido a Pulse!',
          });

          handleSuccessNavigation();
        } else {
          // Fallback - show success and navigate to email verification
          setFeedback({
            tone: 'success',
            text: 'Cuenta creada con éxito. Te enviamos un email de verificación.',
          });

          setTimeout(() => {
            const redirectParam = safeRedirect
              ? `&redirect=${encodeURIComponent(safeRedirect)}`
              : '';
            router.replace(
              `/email-verification?email=${encodeURIComponent(
                email.trim(),
              )}&action=signup${redirectParam}` as any,
            );
          }, 500);
        }
      } else {
        const { error } = await signIn(email.trim(), password.trim());

        if (error) {
          setFeedback({ tone: 'error', text: error.message });
          return;
        }

        setFeedback({
          tone: 'success',
          text: '¡Bienvenido de vuelta!',
        });

        handleSuccessNavigation();
      }
    } catch (error: any) {
      const message =
        error?.message ?? 'Ocurrió un problema inesperado. Intenta de nuevo.';
      setFeedback({ tone: 'error', text: message });
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFeedback(null);
    if (nextMode === AUTH_MODES.reset) {
      setShowEmailForm(true);
    }
    if (nextMode !== AUTH_MODES.reset) {
      setPassword('');
    }
  };

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home' as any);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.safeArea}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      >
        <View style={styles.heroContainer}>
          <Image
            source={require('../../assets/images/auth-hero.png')}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay} pointerEvents="none" />
        </View>

        <Animated.View
          style={[
            styles.card,
            {
              transform: [
                {
                  translateY: revealAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -targetOffset],
                  }),
                },
              ],
            },
          ]}
          onLayout={(event) => setCardHeight(event.nativeEvent.layout.height*2)}
        >
          <Animated.View
            style={{
              transform: [
                {
                  translateY: revealAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -18],
                  }),
                },
              ],
            }}
          >
            <Text variant="h1" color="primary" style={styles.title}>
              {titles[mode]}
            </Text>
            <Text variant="body2" color="muted" style={styles.subtitle}>
              {subtitles[mode]}
            </Text>
          </Animated.View>

          <Animated.View
            style={{
              transform: [
                {
                  translateY: revealAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -28],
                  }),
                },
              ],
            }}
          >
            {mode !== AUTH_MODES.reset && (
              <>
                <Button
                  title="Ingresar con Google"
                  variant="invertedOutline"
                  onPress={handleGoogleSignIn}
                  fullWidth
                  disabled={loading || oauthLoading}
                  loading={oauthLoading}
                  style={styles.googleButton}
                  icon={
                    <Ionicons
                      name="logo-google"
                      size={18}
                      color={colors.neutral[1000]}
                      style={styles.googleIcon}
                    />
                  }
                />
                <View style={styles.dividerRow}>
                  <View style={styles.divider} />
                  <Text
                    variant="caption"
                    color="muted"
                    style={styles.dividerText}
                  >
                    o continúa con tu mail.
                  </Text>
                  <View style={styles.divider} />
                </View>
                {!showEmailForm && <Button
                  title="Continuar con email"
                  variant="inverted"
                  onPress={() => setShowEmailForm(true)}
                  fullWidth
                  disabled={loading || oauthLoading}
                  size="small"
                />}
              </>
            )}
          </Animated.View>

          <Animated.View
            style={[
              styles.revealContainer,
              {
                opacity: revealAnim,
                transform: [
                  {
                    translateY: revealAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [12, 0],
                    }),
                  },
                ],
              },
            ]}
            pointerEvents={showEmailForm ? 'auto' : 'none'}
          >
            <Animated.View
              key={mode}
              style={{
                opacity: formAnim,
                transform: [
                  {
                    translateY: formAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [8, 0],
                    }),
                  },
                ],
              }}
            >
            <View style={styles.fields}>
              <Input
                label="Correo electrónico"
                value={email}
                onChangeText={setEmail}
                placeholder="nombre@ejemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setFocusedField('email')}
                onBlur={() =>
                  setFocusedField((current) =>
                    current === 'email' ? null : current,
                  )
                }
                style={[
                  styles.input,
                  focusedField === 'email' && styles.inputFocused,
                ]}
                labelColor={colors.neutral[900]}
                placeholderTextColor={colors.neutral[500]}
              />

              {mode !== AUTH_MODES.reset && (
                <>
                  <Input
                    label="Contraseña"
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    secureTextEntry
                    autoCapitalize="none"
                    onFocus={() => setFocusedField('password')}
                    onBlur={() =>
                      setFocusedField((current) =>
                        current === 'password' ? null : current,
                      )
                    }
                    style={[
                      styles.input,
                      focusedField === 'password' && styles.inputFocused,
                    ]}
                    labelColor={colors.neutral[900]}
                    placeholderTextColor={colors.neutral[500]}
                  />

                  {mode === AUTH_MODES.signUp && (
                      <View style={styles.passwordValidation}>
                        <Text
                          variant="caption"
                          color="muted"
                          style={styles.validationTitle}
                        >
                          La contraseña debe tener:
                        </Text>
                        {passwordValidation.errors.map((error, index) => (
                          <Text
                            key={index}
                            variant="caption"
                            color="error"
                            style={styles.validationError}
                          >
                            • {error}
                          </Text>
                        ))}
                      </View>
                    )}
                </>
              )}
            </View>

            {feedback && (
              <View
                style={[
                  styles.feedback,
                  feedback.tone === 'error' && styles.error,
                ]}
              >
                <Text
                  variant="body2"
                  color={feedback.tone === 'error' ? 'inverse' : 'success'}
                >
                  {feedback.text}
                </Text>
              </View>
            )}

            <Button
              title={primaryActionLabel}
              disabled={!canSubmit || loading || oauthLoading}
              onPress={handleSubmit}
              fullWidth
              style={styles.primaryButton}
            />

            {mode === AUTH_MODES.signIn && (
              <View>
                <Button
                  title="¿Olvidaste tu contraseña?"
                  variant="inverted"
                  size="small"
                  onPress={() => toggleMode(AUTH_MODES.reset)}
                  disabled={loading || oauthLoading}
                  fullWidth
                />
                <Button
                  title="Crear cuenta"
                  variant="inverted"
                  size="small"
                  onPress={() => toggleMode(AUTH_MODES.signUp)}
                  disabled={loading || oauthLoading}
                  fullWidth
                />
              </View>
            )}

            {mode === AUTH_MODES.signUp && (
              <Button
                title="Volver a iniciar sesión"
                variant="inverted"
                size="small"
                onPress={() => toggleMode(AUTH_MODES.signIn)}
                disabled={loading || oauthLoading}
                style={styles.inlineButton}
                fullWidth
              />
            )}

            {mode === AUTH_MODES.reset && (
              <Button
                title="Volver a iniciar sesión"
                variant="inverted"
                onPress={() => toggleMode(AUTH_MODES.signIn)}
                disabled={loading || oauthLoading}
                style={styles.inlineButton}
                fullWidth
              />
            )}
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </ScrollView>
      <TouchableOpacity
        style={styles.backButton}
        onPress={handleGoBack}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="arrow-back" size={22} color={colors.neutral[0]} />
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    // paddingBottom: spacing[8],
    height: '100%',
    backgroundColor: colors.neutral[0],
    paddingBottom: Platform.OS === 'web' ? spacing[32] : spacing[4],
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
  backButton: {
    position: 'absolute',
    top: spacing[4],
    left: spacing[6],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    elevation: 10,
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
    paddingTop: spacing[8],
  },
  revealContainer: {
    overflow: 'hidden',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.neutral[300],
  },
  dividerText: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  googleIcon: {
    marginLeft: spacing[2],
  },
  fields: {
    marginBottom: spacing[4],
  },
  input: {
    backgroundColor: colors.neutral[0],
    borderColor: colors.neutral[300],
    borderWidth: 1,
    color: colors.neutral[900],
  },
  inputFocused: {
    borderColor: colors.primary[500],
  },
  feedback: {
    backgroundColor: colors.success[100],
    borderRadius: borderRadius.lg,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  error: {
    backgroundColor: colors.error[100],
  },
  primaryButton: {
    marginTop: spacing[2],
    marginBottom: spacing[2],
  },
  inlineButton: {
    marginTop: spacing[2],
  },
  passwordValidation: {
    paddingLeft: spacing[1],
    minHeight: "10%",
  },
  validationTitle: {
    marginBottom: spacing[1],
  },
  validationError: {
    marginLeft: spacing[1],
    lineHeight: 16,
  },
  googleButton: {
    marginBottom: spacing[4],
  },
});
