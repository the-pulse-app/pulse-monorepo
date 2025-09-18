import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, Text } from '../../design-system';

interface EventCardProps {
  event: {
    id: number;
    title: string;
    location: {
      address: string;
      latitude: number;
      longitude: number;
    };
    price?: string;
    distance?: string;
    duration?: string;
    offer?: string;
    timeLeft: string;
    banner: string;
  };
  onPress?: () => void;
}

export default function EventCard({ event, onPress }: EventCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: event.banner }}
        style={styles.image}
        resizeMode="cover"
      />
      {/* <View style={styles.timeTag}>
        <Ionicons name="time-outline" size={12} color={colors.primary[500]} />
        <Text variant="caption" color="primary" style={styles.timeText}>
          {event.timeLeft}
        </Text>
      </View> */}
      <View style={styles.overlay}>
        <View style={styles.info}>
          <View style={styles.left}>
            <Text variant="h2" color="inverse" style={styles.title}>
              {event.title}
            </Text>
            <Text variant="body2" color="inverse" style={styles.location}>
              {event.location.address?.split(',')[2] +
                ',' +
                event.location.address?.split(',')[3] || ''}
            </Text>
          </View>
          <View style={styles.right}>
            <Text variant="h2" color="inverse" style={styles.price}>
              {event.price || event.distance}
            </Text>
            <Text variant="body2" color="inverse" style={styles.duration}>
              {event.duration || event.offer}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function EventCardSkeleton() {
  return (
    <View style={styles.card}>
      {/* Image skeleton */}
      <View style={[styles.image, styles.skeleton]} />

      {/* Time tag skeleton */}
      <View style={[styles.timeTag, styles.skeletonTimeTag]}>
        <View style={styles.skeletonTimeIcon} />
        <View style={styles.skeletonTimeText} />
      </View>

      {/* Overlay skeleton */}
      <View style={styles.overlay}>
        <View style={styles.info}>
          <View style={styles.left}>
            <View style={styles.skeletonTitle} />
            <View style={styles.skeletonLocation} />
          </View>
          <View style={styles.right}>
            <View style={styles.skeletonPrice} />
            <View style={styles.skeletonDuration} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: 200,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  timeTag: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: colors.primary[500],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    marginLeft: 4,
    fontWeight: '600',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 16,
  },
  info: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  left: {
    flex: 1,
  },
  title: {
    marginBottom: 4,
  },
  location: {
    opacity: 0.8,
  },
  right: {
    alignItems: 'flex-end',
  },
  price: {
    marginBottom: 4,
  },
  duration: {
    opacity: 0.8,
  },
  // Skeleton styles
  skeleton: {
    backgroundColor: colors.neutral[800],
  },
  skeletonTimeTag: {
    backgroundColor: colors.neutral[700],
  },
  skeletonTimeIcon: {
    width: 12,
    height: 12,
    backgroundColor: colors.neutral[600],
    borderRadius: 6,
  },
  skeletonTimeText: {
    width: 35,
    height: 10,
    backgroundColor: colors.neutral[600],
    borderRadius: 5,
    marginLeft: 4,
  },
  skeletonTitle: {
    width: '85%',
    height: 20,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: 4,
  },
  skeletonLocation: {
    width: '65%',
    height: 14,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
  skeletonPrice: {
    width: 70,
    height: 20,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: 4,
  },
  skeletonDuration: {
    width: 55,
    height: 14,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
});
