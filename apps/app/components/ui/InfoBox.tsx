import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, colors, spacing, borderRadius } from '../../design-system';

interface InfoBoxProps {
  icon: string;
  primaryLabel: string;
  secondaryLabel: string;
}

export function InfoBox({ icon, primaryLabel, secondaryLabel }: InfoBoxProps) {
  const hasSecondaryText = secondaryLabel && secondaryLabel.trim() !== '';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Ionicons name={icon as any} size={20} color={colors.primary[500]} />
        <View
          style={[styles.textContent, !hasSecondaryText && styles.centeredText]}
        >
          <Text variant="label-large" color="inverse">
            {primaryLabel}
          </Text>
          {hasSecondaryText && (
            <Text
              variant="label-small"
              color="muted"
              style={styles.secondaryText}
            >
              {secondaryLabel}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[4],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  textContent: {
    flex: 1,
  },
  centeredText: {
    justifyContent: 'center',
  },
  secondaryText: {
    lineHeight: spacing[4],
  },
});
