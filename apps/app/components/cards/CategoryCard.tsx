import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Text, colors } from '../../design-system';

interface CategoryCardProps {
  category: {
    id: string;
    title: string;
    image: string;
  };
  onPress?: () => void;
}

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  console.log('category', category);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: category.image }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.overlay}>
        <Text variant="body1" color="inverse" style={styles.title}>
          {category.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export function CategoryCardSkeleton() {
  return (
    <View style={styles.card}>
      {/* Image skeleton */}
      <View style={[styles.image, styles.skeleton]} />

      {/* Overlay skeleton */}
      <View style={styles.overlay}>
        <View style={styles.skeletonTitle} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 120,
    height: 120,
    marginRight: 16,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 12,
    justifyContent: 'flex-end',
  },
  title: {
    fontWeight: '600',
  },
  // Skeleton styles
  skeleton: {
    backgroundColor: colors.neutral[800],
  },
  skeletonTitle: {
    width: '80%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
});
