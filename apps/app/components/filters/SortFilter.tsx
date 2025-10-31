import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme, spacing, borderWidths } from '../../design-system';

type SortOption = 'upcoming' | 'recent';

interface SortFilterProps {
  selectedSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export default function SortFilter({
  selectedSort,
  onSortChange,
}: SortFilterProps) {
  const theme = useTheme();

  const renderChip = (option: SortOption, label: string) => {
    const isSelected = selectedSort === option;

    return (
      <TouchableOpacity
        key={option}
        style={[
          styles.chip,
          {
            backgroundColor: isSelected
              ? theme.colors.primary[500]
              : 'transparent',
            borderColor: isSelected
              ? theme.colors.primary[900]
              : theme.colors.neutral[300],
            borderWidth: borderWidths[1],
          },
        ]}
        onPress={() => onSortChange(option)}
      >
        <Text
          style={[
            styles.chipText,
            {
              color: isSelected
                ? theme.colors.neutral[1000]
                : theme.colors.neutral[300],
            },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {renderChip('upcoming', 'Próximos')}
      {/* {renderChip('recent', 'Recientes')} */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  chip: {
    height: 36,
    paddingHorizontal: spacing[4],
    borderRadius: 14,
    marginRight: spacing[2],
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
