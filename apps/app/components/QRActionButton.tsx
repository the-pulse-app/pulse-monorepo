import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { colors, spacing, Text } from '../design-system';

export interface QRActionButtonProps {
  ticketCount: number;
  onPress: () => void;
  disabled?: boolean;
}

export function QRActionButton({
  ticketCount,
  onPress,
  disabled = false,
}: QRActionButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text variant="body1" color="inverse" style={styles.buttonText}>
            Ver QR's
          </Text>
          <Text variant="body2" color="secondary" style={styles.ticketCount}>
            {ticketCount} {ticketCount === 1 ? 'ticket disponible' : 'tickets disponibles'}
          </Text>
        </View>
        <View style={styles.iconContainer}>
          <View style={styles.qrIcon}>
            <View style={styles.qrGrid}>
              <View style={[styles.qrDot, styles.qrTopLeft]} />
              <View style={[styles.qrDot, styles.qrTopRight]} />
              <View style={[styles.qrDot, styles.qrBottomLeft]} />
              <View style={[styles.qrDot, styles.qrBottomRight]} />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.neutral[900],
    borderRadius: 12,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  buttonText: {
    fontWeight: '600',
    marginBottom: 4,
  },
  ticketCount: {
    opacity: 0.7,
    fontSize: 13,
  },
  iconContainer: {
    marginLeft: spacing[3],
  },
  qrIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#D4FF00',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrGrid: {
    width: 24,
    height: 24,
    position: 'relative',
  },
  qrDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    backgroundColor: colors.neutral[1000],
    borderRadius: 2,
  },
  qrTopLeft: {
    top: 0,
    left: 0,
  },
  qrTopRight: {
    top: 0,
    right: 0,
  },
  qrBottomLeft: {
    bottom: 0,
    left: 0,
  },
  qrBottomRight: {
    bottom: 0,
    right: 0,
  },
});
