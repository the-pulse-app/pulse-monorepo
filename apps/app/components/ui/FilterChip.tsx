import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme, Text } from '../../design-system';

interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  variant?: 'category' | 'activityType' | 'sort' | 'map';
  disabled?: boolean;
}

export default function FilterChip({
  label,
  selected,
  onPress,
  variant = 'category',
  disabled = false,
}: FilterChipProps) {
  const theme = useTheme();
  console.log('🚀 ~ FilterChip ~ theme:', theme);

  const getChipColors = () => {
    if (disabled) {
      return {
        backgroundColor: theme.colors.neutral[200],
        borderColor: theme.colors.neutral[300],
        textColor: theme.colors.neutral[500],
      };
    }

    if (selected) {
      switch (variant) {
        case 'category':
          return {
            backgroundColor: theme.colors.primary[500],
            borderColor: theme.colors.primary[600],
            textColor: theme.colors.neutral[1000],
          };
        case 'activityType':
          return {
            backgroundColor: theme.colors.secondary[500],
            borderColor: theme.colors.secondary[600],
            textColor: theme.colors.neutral[1000],
          };
        case 'sort':
          return {
            backgroundColor: theme.colors.primary[500],
            borderColor: theme.colors.primary[600],
            textColor: theme.colors.neutral[1000],
          };
        case 'map':
          return {
            backgroundColor: theme.colors.neutral[800],
            borderColor: theme.colors.neutral[900],
            textColor: theme.colors.neutral[1000],
          };
        default:
          return {
            backgroundColor: theme.colors.primary[500],
            borderColor: theme.colors.primary[600],
            textColor: theme.colors.neutral[1000],
          };
      }
    }

    return {
      backgroundColor: 'transparent',
      borderColor: theme.colors.neutral[400],
      textColor: theme.colors.neutral[700],
    };
  };

  const colors = getChipColors();

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          borderRadius: theme.borderRadius.full,
        },
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text
        variant="caption-medium"
        style={[styles.label, { color: colors.textColor }]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  label: {
    textAlign: 'center',
  },
});
