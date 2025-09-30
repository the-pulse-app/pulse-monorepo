import React from 'react';
import { TextInput, TextInputProps, StyleSheet, View } from 'react-native';
import { Text } from '../../design-system';
import { colors, brandColors } from '../../design-system/tokens';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  labelColor?: string;
}

export function Input({ label, error, style, labelColor, ...props }: InputProps) {
  return (
    <View style={styles.container}>
      {label && (
        <Text
          variant="body"
          style={[styles.label, labelColor ? { color: labelColor } : null]}
        >
          {label}
        </Text>
      )}
      <TextInput
        style={[styles.input, style, error && styles.inputError]}
        placeholderTextColor={colors.text.secondary}
        {...props}
      />
      {error && (
        <Text variant="caption" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: colors.background.primary,
    color: colors.text.primary,
  },
  inputError: {
    borderColor: brandColors.error,
  },
  error: {
    marginTop: 4,
    color: brandColors.error,
  },
});
