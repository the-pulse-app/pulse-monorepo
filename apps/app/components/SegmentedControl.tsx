import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, Text, useTheme } from '../design-system';

interface SegmentedControlProps {
  options: string[];
  selectedIndex: number;
  onSelectionChange: (index: number) => void;
}

export function SegmentedControl({
  options,
  selectedIndex,
  onSelectionChange,
}: SegmentedControlProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {options.map((option, index) => (
        <TouchableOpacity
          key={option}
          style={[
            styles.segment,
            selectedIndex === index && [
              styles.selectedSegment,
              {
                backgroundColor: theme.colors.primary[500],
                borderWidth: 2,
                borderColor: theme.colors.primary[400],
              },
            ],
          ]}
          onPress={() => onSelectionChange(index)}
        >
          <Text
            variant="body2"
            color={selectedIndex === index ? 'inverse' : 'secondary'}
            style={[
              styles.segmentText,
              selectedIndex === index && styles.selectedText,
            ]}
          >
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.neutral[1000],
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.neutral[800],
    shadowColor: colors.neutral[1000],
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 8,
    alignItems: 'center',
  },
  selectedSegment: {
    // backgroundColor will be set dynamically
  },
  segmentText: {
    fontWeight: 'bold',
  },
  selectedText: {
    fontWeight: 'bold',
    color: colors.neutral[1000],
  },
});