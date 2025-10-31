import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, spacing, borderWidths } from '../../design-system';

interface MapFilterProps {
  showMap: boolean;
  onMapToggle: () => void;
}

export default function MapFilter({
  showMap,
  onMapToggle,
}: MapFilterProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          backgroundColor: showMap
            ? theme.colors.neutral[800]
            : 'transparent',
          borderColor: showMap
            ? theme.colors.neutral[900]
            : theme.colors.neutral[400],
          borderWidth: borderWidths[1],
        },
      ]}
      onPress={onMapToggle}
    >
      <Ionicons
        name="map-outline"
        size={16}
        color={showMap ? theme.colors.neutral[100] : theme.colors.neutral[700]}
        style={styles.icon}
      />
      <Text
        style={[
          styles.chipText,
          {
            color: showMap
              ? theme.colors.neutral[100]
              : theme.colors.neutral[700],
          },
        ]}
      >
        Mapa
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: spacing[4],
    borderRadius: 14,
    marginRight: spacing[2],
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing[1],
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
});