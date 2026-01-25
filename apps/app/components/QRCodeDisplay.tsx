import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { colors, Text, useTheme } from '../design-system';

export interface QRCodeDisplayProps {
  data: string;
  size?: number;
  logo?: any;
  label?: string;
  showLabel?: boolean;
}

export function QRCodeDisplay({
  data,
  size = 250,
  logo,
  label,
  showLabel = true,
}: QRCodeDisplayProps) {
  const theme = useTheme();

  if (!data) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <ActivityIndicator size="large" color={theme.colors.primary[400]} />
        <Text variant="body2" color="secondary" style={styles.loadingText}>
          Generando QR...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.qrContainer}>
        <QRCode
          value={data}
          size={size}
          color={colors.neutral[1000]}
          backgroundColor={colors.neutral[0]}
          logo={logo}
          logoSize={logo ? size * 0.2 : undefined}
          logoBackgroundColor="transparent"
        />
      </View>
      {showLabel && label && (
        <Text
          variant="body1"
          color="inverse"
          style={styles.label}
          numberOfLines={1}
        >
          {label?.toUpperCase()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrContainer: {
    padding: 16,
    backgroundColor: colors.neutral[0],
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    textAlign: 'center',
  },
  label: {
    marginTop: 12,
    textAlign: 'center',
    opacity: 0.9,
  },
});
