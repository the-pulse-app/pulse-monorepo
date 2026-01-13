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
/*
import { reviewControllerCreate } from '../../../api-client/dist/review/reviewControllerCreate';
*/

const RAY_COLOR = '#CDDC2A';

type Step = 1 | 2;

export default function ReviewActivityScreen() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams<{ activityId: string }>();
  const { session, showAuthPrompt } = useAuth();

  const [step, setStep] = useState<Step>(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

      router.replace('/home');
    } catch (e) {
      console.error('Error creating review', e);
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- RATING ---------- */
  const renderRays = () => (
    <View style={styles.raysRow}>
      {Array.from({ length: 5 }).map((_, idx) => {
        const value = idx + 1;
        const active = rating >= value;

        return (
          <TouchableOpacity
            key={value}
            onPress={() => setRating(value)}
            activeOpacity={0.8}
          >
            <View style={styles.rayWrapper}>
              <Image
                source={require('../../assets/rayoreview.png')}
                style={styles.rayBase}
              />
              {active && (
                <Image
                  source={require('../../assets/rayoreview_filled.png')}
                  style={styles.rayFilled}
                />
              )}
            </View>
          </TouchableOpacity>
        );
      })}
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
  };

  const canClose =
    step === 2 && comment.trim().length >= 10;

  return (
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
            title={step === 2 ? 'LISTO' : 'SIGUIENTE'}
            onPress={() => {
              if (step === 1) setStep(2);
              else handleSubmit();
            }}
            disabled={!canContinue}
            style={styles.nextButton}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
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
    gap: 12,
  },

  ray: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },

  rayWrapper: {
    width: 40,
    height: 40,
  },

  rayBase: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    tintColor: colors.neutral[600],
  },

  rayFilled: {
    position: 'absolute',
    width: 40,
    height: 40,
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
    width: 160
  }
});

