import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  BackHandler,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  Image,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../contexts/AuthContext';
import { colors, spacing, Text } from '../../design-system';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';

import { reviewControllerCreate } from '@pulse/api-client/react';
import { useMutation } from '@tanstack/react-query';
import RayIcon from '@/components/ui/RayIcon';
import { reviewStyles } from '@/styles/reviewStyles';

const RAY_COLOR = colors.primary[400];

const STEP = {
  RATING: 'rating',
  COMMENT: 'comment',
  CONFIRM: 'confirm',
} as const;

type Step = (typeof STEP)[keyof typeof STEP];

const STEP_INDEX: Record<Step, number> = {
  [STEP.RATING]: 0,
  [STEP.COMMENT]: 1,
  [STEP.CONFIRM]: 2,
};

type StepConfig = {
  buttonTitle: string;
  showBack: boolean;
  canClose: boolean;
  canContinue: (rating: number, comment: string) => boolean;
  onPress: (params: {
    setStep: (step: Step) => void;
    handleSubmit: () => void;
    router: ReturnType<typeof useRouter>;
  }) => void;
};

const reviewScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary[900],
    paddingHorizontal: spacing[2],
  },

  closeBtn: {
    marginTop: spacing[6],
    width: 40,
  },

  content: {
    flex: 1,
    marginTop: -35,
    paddingHorizontal: spacing[2],
    justifyContent: 'center',
  },

  title: {
    fontSize: 24,
    lineHeight: 40,
    letterSpacing: -1,
    fontWeight: '700',
    color: colors.neutral[50],
  },

  subtitle: {
    color: colors.neutral[300],
    marginBottom: 7,
  },

  raysRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 26,
  },

  rayBase: {
    resizeMode: 'contain',
    tintColor: colors.neutral[600],
  },

  rayFilled: {
    position: 'absolute',
    resizeMode: 'contain',
    tintColor: RAY_COLOR,
  },

  textArea: {
    backgroundColor: colors.primary[900],
    color: colors.neutral[50],
    borderWidth: 1,
    borderColor: colors.neutral[700],
    minHeight: 160,
    textAlignVertical: 'top',
    paddingRight: 4,
  },

  footer: {
    paddingBottom: spacing[2.5],
  },

  progress: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 15,
    paddingHorizontal: spacing[4],
  },

  progressBar: {
    flex: 1,
    height: 3,
    backgroundColor: colors.neutral[700],
    borderRadius: 2,
  },

  progressActive: {
    backgroundColor: colors.neutral[50],
  },

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing[4],
  },
  buttonRowSplit: {
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  halfButton: {
    flex: 1,
    minWidth: 0,
  },

  thankYouContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  thankYouLogo: {
    width: 120,
    height: 120,
    marginBottom: spacing[6],
  },

  thankYouTitle: {
    fontSize: 24,
    lineHeight: 40,
    letterSpacing: -1,
    fontWeight: '700',
    color: colors.neutral[50],
    marginBottom: spacing[1],
  },

  thankYouSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.neutral[300],
    textAlign: 'center',
  },
});

export default function ReviewActivityScreen() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams<{ activityId?: string }>();
  const { session, showAuthPrompt, loading } = useAuth();

  const [step, setStep] = useState<Step>(STEP.RATING);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const [toastState, setToastState] = useState<{
    open: boolean;
    message?: string;
    variant?: 'alreadyreviewed';
  }>({ open: false });

  const styles = reviewScreenStyles;

  useEffect(() => {
    if (loading) return;
    if (!session) {
      const redirectTo = activityId ? `/review/${activityId}` : '/review';
      router.replace(
        `/sign-in?redirect=${encodeURIComponent(redirectTo)}` as any,
      );
    }
  }, [activityId, loading, router, session]);

  /* ---------- BACK HANDLING ---------- */
  const handleGoBack = useCallback(() => {
    if (step === STEP.COMMENT) setStep(STEP.RATING);
  }, [step]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleGoBack();
      return true;
    });
    return () => sub.remove();
  }, [handleGoBack]);

  /* ---------- SUBMIT ---------- */
  const createReviewMutation = useMutation({
    mutationFn: (data: {
      activityId: string;
      rating: number;
      comment: string;
    }) => reviewControllerCreate(data),
    onSuccess: () => {
      // Si se creó correctamente, avanzamos al paso de confirmación
      setStep(STEP.CONFIRM);
    },
    onError: (error: any) => {
      console.error('Error creating review', error);

      // Manejo de caso "User already reviewed this activity"
      const errorMessage =
        error?.response?.data?.message ?? error?.message ?? '';

      if (
        errorMessage === 'Ya dejaste una reseña para esta actividad' ||
        errorMessage.includes('Ya dejaste una reseña para esta actividad') ||
        errorMessage === 'User already reviewed this activity' ||
        errorMessage.includes('User already reviewed this activity')
      ) {
        setToastState({
          open: true,
          message: 'Ya dejaste una reseña en esta actividad!',
          variant: 'alreadyreviewed',
        });
      } else {
        setToastState({
          open: true,
          message: 'Error al publicar la reseña, intenta nuevamente',
        });
      }
    },
  });

  const handleSubmit: () => void = () => {
    if (!session) {
      showAuthPrompt();
      return;
    }

    if (!activityId) {
      setToastState({
        open: true,
        message: 'Error: actividad no encontrada',
      });
      return;
    }

    createReviewMutation.mutate({
      activityId,
      rating,
      comment: comment.trim(),
    });
  };

  /* ---------- STEP CONFIGURATION ---------- */
  const stepConfig: Record<Step, StepConfig> = {
    [STEP.RATING]: {
      buttonTitle: 'SIGUIENTE',
      showBack: false,
      canClose: false,
      canContinue: (rating) => rating > 0,
      onPress: ({ setStep }) => {
        setStep(STEP.COMMENT);
      },
    },
    [STEP.COMMENT]: {
      buttonTitle: 'LISTO',
      showBack: true,
      canClose: false,
      canContinue: (_, comment) =>
        comment.trim().length >= 10 && comment.length <= 256,
      onPress: ({ handleSubmit }) => {
        handleSubmit();
      },
    },
    [STEP.CONFIRM]: {
      buttonTitle: 'CERRAR',
      showBack: false,
      canClose: true,
      canContinue: () => true,
      onPress: ({ router }) => {
        router.replace('/home');
      },
    },
  };

  const currentStepConfig = stepConfig[step];
  const canContinue = useMemo(
    () => currentStepConfig.canContinue(rating, comment),
    [currentStepConfig, rating, comment],
  );

  /* ---------- RATING ---------- */
  const renderRays = () => (
    <View style={styles.raysRow}>
      {Array.from({ length: 5 }).map((_, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setRating(i + 1)}
          activeOpacity={0.8}
        >
          <RayIcon active={i < rating} style={reviewStyles.ratingIcon} />
        </TouchableOpacity>
      ))}
    </View>
  );

  /* ---------- CONTENT ---------- */
  const renderContent = () => {
    if (step === STEP.RATING) {
      return (
        <>
          <Text style={styles.title}>¿Cómo estuvo la aventura?</Text>
          <Text style={styles.subtitle}>
            Compartí tu experiencia con la comunidad Pulser
          </Text>
          {renderRays()}
        </>
      );
    }

    if (step === STEP.COMMENT) {
      return (
        <>
          <Text style={styles.title}>Escribí tu reseña</Text>
          <Text style={styles.subtitle}>
            Tu opinión puede guiar a la próxima persona
          </Text>

          <Input
            multiline
            placeholderTextColor={colors.neutral[500]}
            maxLength={256}
            value={comment}
            onChangeText={setComment}
            placeholder="Contá lo mejor de la experiencia, cómo estuvo la organización y qué tips le darías a alguien que quiera hacerlo"
            style={styles.textArea}
          />
        </>
      );
    }

    // Step 3
    return (
      <View style={styles.thankYouContainer}>
        <Image
          source={require('../../assets/Group.png')}
          style={styles.thankYouLogo}
          resizeMode="contain"
        />
        <Text style={styles.thankYouTitle}>Lo que contás suma</Text>
        <Text style={styles.thankYouSubtitle}>
          Gracias por ser parte de la comunidad Pulser
        </Text>
      </View>
    );
  };

  if (loading || !session) {
    return <View style={styles.container} />;
  }

  return (
    <>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* CLOSE (solo confirm) */}
        {currentStepConfig.canClose && (
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => router.replace('/home')}
          >
            <Ionicons name="close" size={24} color={colors.neutral[50]} />
          </TouchableOpacity>
        )}

        <View style={styles.content}>{renderContent()}</View>

        <View style={styles.footer}>
          {step !== STEP.CONFIRM && (
            <View style={styles.progress}>
              {[STEP.RATING, STEP.COMMENT].map((progressStep) => (
                <View
                  key={progressStep}
                  style={[
                    styles.progressBar,
                    STEP_INDEX[step] >= STEP_INDEX[progressStep] &&
                      styles.progressActive,
                  ]}
                />
              ))}
            </View>
          )}

          <View
            style={[
              styles.buttonRow,
              currentStepConfig.showBack && styles.buttonRowSplit,
            ]}
          >
            {currentStepConfig.showBack && (
              <Button
                title="ATRAS"
                variant="transparent"
                onPress={() => setStep(STEP.RATING)}
                style={styles.halfButton}
              />
            )}
            <Button
              title={currentStepConfig.buttonTitle}
              onPress={() =>
                currentStepConfig.onPress({
                  setStep,
                  handleSubmit,
                  router,
                })
              }
              disabled={
                !canContinue ||
                (step === STEP.COMMENT && createReviewMutation.isPending)
              }
              style={styles.halfButton}
            />
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* TOAST */}
      {toastState.open && (
        <Toast
          message={toastState.message}
          onClose={() => setToastState({ open: false })}
          variant={toastState.variant}
        />
      )}
    </>
  );
}
