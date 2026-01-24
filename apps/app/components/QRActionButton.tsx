import React from 'react';
import { TouchableOpacity, View, StyleSheet, Image } from 'react-native';
import { colors, spacing, Text } from '../design-system';
import qrsImage from '@/assets/qrs.png';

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
      style={[styles.button, disabled && { opacity: 0.5 }]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text variant="h2" color="inverse">
            Ver QRs
          </Text>
          <Text variant="body2" color="inverse" style={styles.ticketCount}>
            {ticketCount}{' '}
            {ticketCount === 1 ? 'QR disponible' : 'QRs disponibles'}
          </Text>
        </View>
        <View style={styles.iconContainer}>
          <Image
            source={qrsImage}
            style={styles.qrImage}
            resizeMode="contain"
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.neutral[700],
    borderRadius: 12,
    padding: spacing[4],
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  ticketCount: {
    opacity: 0.7,
    fontSize: 13,
  },
  iconContainer: {
    marginLeft: spacing[3],
  },
  qrImage: {
    width: 30,
    height: 30,
  },
});
