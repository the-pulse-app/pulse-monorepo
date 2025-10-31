import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import {
  useTheme,
  spacing,
  borderRadius,
  borderWidths,
} from '../../design-system';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = '¿Qué estás buscando?',
}: SearchBarProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.searchContainer,
        {
          backgroundColor: theme.colors.neutral[1000],
          borderColor: theme.colors.neutral[300],
          borderWidth: borderWidths[1],
          borderRadius: borderRadius.lg,
        },
      ]}
    >
      <TextInput
        style={[
          styles.searchInput,
          {
            ...theme.typography.body.body2,
            color: theme.colors.neutral[100],
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.neutral[500]}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    marginBottom: spacing[4],
    flexDirection: 'row',
    width: '100%',
    overflow: 'hidden',
  },
  searchInput: {
    flex: 1,
    height: spacing[9],
    paddingHorizontal: spacing[4],
  },
});
