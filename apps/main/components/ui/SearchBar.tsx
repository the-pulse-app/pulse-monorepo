import React from "react";
import { View, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme, Text } from "../../design-system";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSearch?: () => void;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = "¿Qué estás buscando?",
  onSearch,
}: SearchBarProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.searchContainer,
        {
          backgroundColor: theme.colors.overlay.light,
          borderRadius: theme.borderRadius.full,
          ...theme.shadows.md,
        },
      ]}
    >
      <TextInput
        style={[
          styles.searchInput,
          {
            ...theme.typography.body.medium,
            color: theme.colors.neutral[800],
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.neutral[500]}
        value={value}
        onChangeText={onChangeText}
      />
      <TouchableOpacity
        style={[
          styles.searchButton,
          {
            backgroundColor: theme.colors.primary[500],
          },
        ]}
        onPress={onSearch}
      >
        <Text variant="button-medium" color="inverse">
          Buscar
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 600,
    marginBottom: 40,
    overflow: "hidden",
  },
  searchInput: {
    flex: 1,
    height: 56,
    paddingHorizontal: 24,
  },
  searchButton: {
    paddingHorizontal: 32,
    justifyContent: "center",
    alignItems: "center",
  },
});
