import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  BackHandler,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../contexts/AuthContext';
import { colors, spacing, Text } from '../../design-system';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../../dashboard/src/components/ui/toast';

import { reviewControllerCreate } from '@pulse/api-client/react';
import RayIcon from '@/components/ui/RayIcon';
import { reviewStyles } from '@/styles/reviewStyles';

const RAY_COLOR = '#CDDC2A';

type Step = 1 | 2 | 3;

export default function ReviewActivityScreen() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams<{ activityId: string }>();
  const { session, showAuthPrompt } = useAuth();

  const [step, setStep] = useState<Step>(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Toast states
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVariant, setToastVariant] = useState<'default' | 'alreadyreviewed'>('default');

  /* ---------- BACK HANDLING ---------- */
  const handleGoBack = useCallback(() => {
    if (step === 2) setStep(1);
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
    if (step === 1) return rating > 0;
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
      setToastMessage('¡Reseña publicada correctamente!');
      setToastVariant('default');
      setShowToast(true);

      router.replace('/home');
    } catch (e: any) {
      console.error('Error creating review', e);

      // Manejo de caso "User already reviewed this activity"
      if (
        e?.response?.data?.message === 'User already reviewed this activity' ||
        e?.message?.includes('User already reviewed this activity')
      ) {
        setToastMessage('Ya dejaste una reseña en esta actividad!');
        setToastVariant('alreadyreviewed');
        setShowToast(true);
      } else {
        setToastMessage('Error al publicar la reseña, intenta nuevamente');
        setToastVariant('default');
        setShowToast(true);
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
    if (step === 1) {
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

    if (step === 2) {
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


  const canClose = step === 3

  return (
    <>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* CLOSE (solo step 2) */}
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
            {[1, 2].map(i => (
              <View
                key={i}
                style={[
                  styles.progressBar,
                  step >= i && styles.progressActive,
                ]}
              />
            ))}
          </View>

          <View style={styles.buttonRow}>
            <Button
              title={step === 2 ? 'LISTO' : step === 3 ? 'CERRAR' : 'SIGUIENTE'}
              onPress={() => {
                if (step === 1) setStep(2);
                else if (step === 2) {
                  handleSubmit();
                  setStep(3); //  después de submit vamos a step 3
                } else {
                  router.replace('/home'); //  cerrar en step 3
                }
              }}
              disabled={
                (step === 1 && !canContinue) ||
                (step === 2 && (!canContinue || submitting))
              }
              style={styles.nextButton}
            />
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* TOAST */}
      {showToast && (
        <Toast
          message={toastMessage}
          onClose={() => setShowToast(false)}
          variant={toastVariant} // variante default o alreadyreviewed
        />
      )}
    </>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingHorizontal: spacing.lg,
  },

  closeBtn: {
    marginTop: spacing.lg,
    width: 40,
  },

  content: {
    flex: 1,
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
    marginBottom: spacing.xs,
  },

  raysRow: {
    flexDirection: 'row',
    gap: 16, // un poco más de separación
  },

  ray: {
    // antes 40
    resizeMode: 'contain',
  },

  rayWrapper: {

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
    backgroundColor: '#000',
    color: colors.neutral[50],
    borderWidth: 1,
    borderColor: colors.neutral[700],
    minHeight: 160,
    textAlignVertical: 'top',
  },

  footer: {
    paddingBottom: 10,
  },

  progress: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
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
  },

  nextButton: {
    backgroundColor: RAY_COLOR,
    width: 160,
  },

  thankYouContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  thankYouLogo: {
    width: 120,
    height: 120,
    marginBottom: spacing.lg,
  },

  thankYouTitle: {
    fontSize: 24,
    lineHeight: 40,
    letterSpacing: -1,
    fontWeight: '700',
    color: colors.neutral[50],
    marginBottom: spacing.xs,
  },

  thankYouSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.neutral[300],
    textAlign: 'center',
  },
});
