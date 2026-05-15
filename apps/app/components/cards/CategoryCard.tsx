import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Text, colors, spacing } from '../../design-system';

interface CategoryCardProps {
  category: {
    id: string;
    title: string;
    image: string;
  };
  onPress?: () => void;
}

const CHIP_SIZE = 80;

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.outer, pressed && styles.outerPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={category.title}
    >
      <View style={styles.imageWrapper}>
        <Image
          source={{ uri: category.image }}
          style={styles.image}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={150}
        />
      </View>
      <Text variant="body2" style={styles.label} numberOfLines={1}>
        {category.title}
      </Text>
    </Pressable>
  );
}

export function CategoryCardSkeleton() {
  return (
    <View style={styles.outer}>
      <View style={[styles.imageWrapper, styles.skeletonImage]} />
      <View style={styles.skeletonLabel} />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: 96,
    alignItems: 'center',
    marginRight: spacing[3],
  },
  outerPressed: {
    transform: [{ scale: 0.96 }],
  },
  imageWrapper: {
    width: CHIP_SIZE,
    height: CHIP_SIZE,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.neutral[800],
    backgroundColor: colors.neutral[900],
  },
  image: {
    width: '100%',
    height: '100%',
  },
  label: {
    marginTop: spacing[2],
    color: colors.neutral[200],
    textAlign: 'center',
    width: '100%',
  },
  skeletonImage: {
    backgroundColor: colors.neutral[800],
    borderColor: colors.neutral[800],
  },
  skeletonLabel: {
    width: 60,
    height: 12,
    borderRadius: 4,
    backgroundColor: colors.neutral[800],
    marginTop: spacing[2],
  },
});
