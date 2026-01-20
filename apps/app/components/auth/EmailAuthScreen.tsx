import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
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
  'sign-in': 'Bienvenido de nuevo',
  'sign-up': 'Crea tu cuenta',
  reset: 'Restablece tu contraseña',
};

const subtitles: Record<AuthMode, string> = {
  'sign-in': 'Accede a Pulse con tus credenciales',
  'sign-up': 'Únete a Pulse en segundos',
  reset: 'Te enviaremos un enlace para restablecerla',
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
  const { signIn, signUp, resetPassword } = useAuth();
  const safeRedirect =
    redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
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

  const handleSubmit = async () => {
    if (!canSubmit || loading) {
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
          // Email confirmation required - redirect to email verification screen
          setFeedback({
            tone: 'success',
            text: 'Cuenta creada con éxito. Te enviamos un email de verificación.',
          });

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
          }, 2000);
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
          }, 2000);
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
    if (nextMode !== AUTH_MODES.reset) {
      setPassword('');
    }
  };

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.safeArea, { paddingTop: insets.top }]}
    >
      <View style={styles.inner}>
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleGoBack}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            {titles[mode]}
          </Text>
          <Text variant="body1" color="muted" style={styles.subtitle}>
            {subtitles[mode]}
          </Text>
        </View>

        <View style={styles.card}>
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
              labelColor={colors.neutral[0]}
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
                  labelColor={colors.neutral[0]}
                  placeholderTextColor={colors.neutral[500]}
                />

                {mode === AUTH_MODES.signUp &&
                  password &&
                  passwordValidation.errors.length > 0 && (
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
            disabled={!canSubmit || loading}
            onPress={handleSubmit}
            fullWidth
            style={styles.primaryButton}
          />

          {mode !== AUTH_MODES.reset && (
            <View style={styles.switchRow}>
              <Text variant="body2" color="muted">
                {mode === AUTH_MODES.signUp
                  ? '¿Ya tienes una cuenta?'
                  : '¿No tienes cuenta?'}
              </Text>
              <Button
                title={mode === AUTH_MODES.signUp ? 'Ingresar' : 'Crear cuenta'}
                variant="ghost"
                onPress={() =>
                  toggleMode(
                    mode === AUTH_MODES.signUp
                      ? AUTH_MODES.signIn
                      : AUTH_MODES.signUp,
                  )
                }
                disabled={loading}
              />
            </View>
          )}

          {mode !== AUTH_MODES.reset && (
            <Button
              title="¿Olvidaste tu contraseña?"
              variant="ghost"
              onPress={() => toggleMode(AUTH_MODES.reset)}
              disabled={loading}
              fullWidth
            />
          )}

          {mode === AUTH_MODES.reset && (
            <Button
              title="Volver a iniciar sesión"
              variant="ghost"
              onPress={() => toggleMode(AUTH_MODES.signIn)}
              disabled={loading}
              style={styles.inlineButton}
            />
          )}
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
  backButton: {
    position: 'absolute',
    top: spacing[4],
    left: spacing[6],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[900],
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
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
  inputFocused: {
    borderColor: colors.primary[500],
  },
  feedback: {
    backgroundColor: colors.success[900],
    borderRadius: borderRadius.lg,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  error: {
    backgroundColor: colors.error[900],
  },
  primaryButton: {
    marginTop: spacing[1],
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  inlineButton: {
    alignSelf: 'center',
  },
  passwordValidation: {
    marginTop: spacing[2],
    paddingLeft: spacing[1],
  },
  validationTitle: {
    marginBottom: spacing[1],
  },
  validationError: {
    marginLeft: spacing[1],
    lineHeight: 16,
  },
});
