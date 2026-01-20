import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, colors, borderRadius, spacing, shadows } from '../../design-system';

type ToastProps = {
  message?: string;
  onClose: () => void;
  variant?: 'default' | 'alreadyreviewed';
};

export function Toast({
  message = '',
  onClose,
  variant = 'default',
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const showAction = variant === 'default';

  return (
    <>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={[styles.modal, !showAction && styles.modalCompact]}>
        <Pressable style={styles.closeButton} onPress={onClose}>
          <Text variant="body2" style={styles.closeButtonText}>
            x
          </Text>
        </Pressable>

        <Text variant="h2" style={[styles.message, !showAction && styles.messageCompact]}>
          {message}
        </Text>

        {showAction && (
          <Pressable style={styles.actionButton} onPress={onClose}>
            <Text variant="button1" style={styles.actionButtonText}>
              Aceptar
            </Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay.black.softer,
  },
  modal: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 320,
    transform: [{ translateX: -160 }, { translateY: -100 }],
    backgroundColor: colors.primary[900],
    borderRadius: borderRadius['3xl'],
    paddingTop: spacing[6],
    paddingBottom: spacing[5],
    paddingHorizontal: spacing[5],
    alignItems: 'center',
    ...shadows['2xl'],
  },
  modalCompact: {
    paddingVertical: spacing[5],
  },
  closeButton: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    height: 28,
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: colors.neutral[300],
  },
  message: {
    textAlign: 'center',
    marginBottom: spacing[5],
    color: colors.neutral[0],
  },
  messageCompact: {
    marginBottom: spacing[3],
  },
  actionButton: {
    backgroundColor: colors.primary[400],
    borderRadius: borderRadius['2xl'],
    paddingVertical: spacing[2.5],
    paddingHorizontal: spacing[5],
  },
  actionButtonText: {
    color: colors.primary[900],
  },
});
