import React from 'react';
import {
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  View,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../ThemeProvider';
import { spacing } from '../tokens/spacing';
import Text from './Text';

interface TextInputProps extends Omit<RNTextInputProps, 'style'> {
  label?: string;
  error?: string;
  variant?: 'default' | 'outlined';
  size?: 'small' | 'medium' | 'large';
}

export default function TextInput({
  label,
  error,
  variant = 'default',
  size = 'medium',
  placeholder,
  value,
  onChangeText,
  ...props
}: TextInputProps) {
  const theme = useTheme();

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: spacing[2], // 8px
          paddingHorizontal: spacing[3], // 12px
          fontSize: 14,
        };
      case 'large':
        return {
          paddingVertical: spacing[4], // 16px
          paddingHorizontal: spacing[5], // 20px
          fontSize: 18,
        };
      default: // medium
        return {
          paddingVertical: spacing[3], // 12px
          paddingHorizontal: spacing[4], // 16px
          fontSize: 16,
        };
    }
  };

  const sizeStyles = getSizeStyles();

  const inputStyles = [
    styles.input,
    {
      backgroundColor: theme.colors.neutral[800],
      borderColor: error ? theme.colors.destructive : theme.colors.neutral[700],
      color: theme.colors.neutral[50],
      ...sizeStyles,
    },
    variant === 'outlined' && {
      borderWidth: 2,
    },
  ];

  return (
    <View style={styles.container}>
      {label && (
        <Text variant="body2" color="inverse" style={styles.label}>
          {label}
        </Text>
      )}
      <RNTextInput
        style={inputStyles}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.neutral[400]}
        value={value}
        onChangeText={onChangeText}
        {...props}
      />
      {error && (
        <Text variant="caption" color="error" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[4], // 16px
  },
  label: {
    marginBottom: spacing[1], // 4px
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    fontFamily: 'System', // Use system font
    minHeight: 44, // Minimum touch target
  },
  error: {
    marginTop: spacing[1], // 4px
  },
});
