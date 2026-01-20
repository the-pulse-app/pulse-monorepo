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
  const { activityId } = useLocalSearchParams<{ activityId: string }>();
  const { session, showAuthPrompt } = useAuth();

  const [step, setStep] = useState<Step>(STEP.RATING);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [toastState, setToastState] = useState<{
    open: boolean;
    message?: string;
    variant?: 'alreadyreviewed';
  }>({ open: false });

  const styles = reviewScreenStyles;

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

  /* ---------- VALIDATION ---------- */
  const canContinue = useMemo(() => {
    if (step === STEP.RATING) return rating > 0;
    return comment.trim().length >= 10 && comment.length <= 256;
  }, [step, rating, comment]);

  /* ---------- SUBMIT ---------- */
  const handleSubmit = async () => {
    if (!session) {
      showAuthPrompt();
      return;
    }

    try {
      setSubmitting(true);

      await reviewControllerCreate({
        activityId,
        rating,
        comment: comment.trim(),
      });

      // Si se creó correctamente, mostramos toast default
      setToastState({
        open: true,
        message: '¡Reseña publicada correctamente!',
      });

      router.replace('/home');
    } catch (e: any) {
      console.error('Error creating review', e);

      // Manejo de caso "User already reviewed this activity"
      if (
        e?.response?.data?.message === 'User already reviewed this activity' ||
        e?.message?.includes('User already reviewed this activity')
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
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- RATING ---------- */
  const renderRays = () => (
    <View style={styles.raysRow}>
      {Array.from({ length: 5 }).map((_, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setRating(i + 1)}
          activeOpacity={0.8}
        >
          <RayIcon
            active={i < rating}
            style={reviewStyles.ratingIcon}
          />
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


  const canClose = step === STEP.CONFIRM;
  const showBack = step === STEP.COMMENT;

  return (
    <>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
          {/* CLOSE (solo confirm) */}
        {canClose && (
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => router.replace('/home')}
          >
            <Ionicons name="close" size={24} color={colors.neutral[50]} />
          </TouchableOpacity>
        )}

        <View style={styles.content}>{renderContent()}</View>

        <View style={styles.footer}>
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

          <View style={[styles.buttonRow, showBack && styles.buttonRowSplit]}>
            {showBack && (
              <Button
                title="ATRAS"
                variant="transparent"
                onPress={() => setStep(STEP.RATING)}
                style={styles.halfButton}
              />
            )}
            <Button
              title={
                step === STEP.COMMENT
                  ? 'LISTO'
                  : step === STEP.CONFIRM
                    ? 'CERRAR'
                    : 'SIGUIENTE'
              }
              onPress={() => {
                if (step === STEP.RATING) setStep(STEP.COMMENT);
                else if (step === STEP.COMMENT) {
                  handleSubmit();
                  setStep(STEP.CONFIRM);
                } else {
                  router.replace('/home');
                }
              }}
              disabled={
                (step === STEP.RATING && !canContinue) ||
                (step === STEP.COMMENT && (!canContinue || submitting))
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
