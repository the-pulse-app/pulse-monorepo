import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { spacing } from '../../design-system';

interface FilterChipsContainerProps {
  children: React.ReactNode;
}

export default function FilterChipsContainer({ children }: FilterChipsContainerProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[6],
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: spacing[5],
    paddingRight: spacing[10],
  },
});