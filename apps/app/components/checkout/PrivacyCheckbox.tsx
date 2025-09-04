import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme, Text } from '../../design-system';

interface PrivacyCheckboxProps {
  checked: boolean;
  onToggle: () => void;
}

export default function PrivacyCheckbox({
  checked,
  onToggle,
}: PrivacyCheckboxProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity style={styles.privacySection} onPress={onToggle}>
      <View
        style={[
          styles.checkbox,
          {
            borderColor: theme.colors.neutral[400],
            backgroundColor: checked ? theme.colors.primary[500] : 'transparent',
          },
        ]}
      >
        {checked && (
          <Text style={[styles.checkmark, { color: theme.colors.neutral[900] }]}>
            ✓
          </Text>
        )}
      </View>
      <Text variant="body2" color="muted" style={styles.privacyText}>
        Acepto las políticas de privacidad
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  privacySection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderRadius: 2,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 10,
    fontWeight: '600',
  },
  privacyText: {
    fontSize: 12,
  },
});