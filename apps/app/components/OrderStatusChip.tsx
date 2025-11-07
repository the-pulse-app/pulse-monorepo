import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing, Text } from '../design-system';
import { getOrderStatusInfo } from '../utils/orderStatus';

export interface OrderStatusChipProps {
  status: string;
  variant?: 'small' | 'medium' | 'large';
  showDot?: boolean;
}

export function OrderStatusChip({
  status,
  variant = 'medium',
  showDot = true
}: OrderStatusChipProps) {
  const statusInfo = getOrderStatusInfo(status);

  const getColorStyles = () => {
    switch (statusInfo.color) {
      case 'success':
        return {
          backgroundColor: colors.neutral[900],
          dotColor: colors.success[400],
        };
      case 'warning':
        return {
          backgroundColor: colors.neutral[900],
          dotColor: colors.warning[400],
        };
      case 'error':
        return {
          backgroundColor: colors.neutral[900],
          dotColor: colors.error[400],
        };
      default:
        return {
          backgroundColor: colors.neutral[900],
          dotColor: colors.neutral[600],
        };
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'small':
        return {
          container: styles.containerSmall,
          text: styles.textSmall,
          dot: styles.dotSmall,
        };
      case 'large':
        return {
          container: styles.containerLarge,
          text: styles.textLarge,
          dot: styles.dotLarge,
        };
      default:
        return {
          container: styles.containerMedium,
          text: styles.textMedium,
          dot: styles.dotMedium,
        };
    }
  };

  const colorStyles = getColorStyles();
  const variantStyles = getVariantStyles();

  return (
    <View style={[
      styles.container,
      variantStyles.container,
      { backgroundColor: colorStyles.backgroundColor }
    ]}>
      {showDot && (
        <View style={[
          styles.dot,
          variantStyles.dot,
          { backgroundColor: colorStyles.dotColor }
        ]} />
      )}
      <Text
        variant="body2"
        color="inverse"
        style={[styles.text, variantStyles.text]}
      >
        {statusInfo.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },

  // Container variants
  containerSmall: {
    paddingHorizontal: spacing[1],
    paddingVertical: 2,
  },
  containerMedium: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
  },
  containerLarge: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },

  // Dot styles
  dot: {
    borderRadius: 4,
    marginRight: spacing[1],
  },
  dotSmall: {
    width: 6,
    height: 6,
  },
  dotMedium: {
    width: 8,
    height: 8,
    marginRight: spacing[2],
  },
  dotLarge: {
    width: 10,
    height: 10,
    marginRight: spacing[2],
  },

  // Text styles
  text: {
    fontWeight: '600',
  },
  textSmall: {
    fontSize: 11,
  },
  textMedium: {
    fontSize: 12,
  },
  textLarge: {
    fontSize: 14,
  },
});