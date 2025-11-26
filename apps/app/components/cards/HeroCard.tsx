import React from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, Text } from '../../design-system';

const { width } = Dimensions.get('window');

interface HeroCardProps {
  event: {
    id: number;
    title: string;
    location: {
      address: string;
      latitude: number;
      longitude: number;
    };
    price: string;
    duration: string;
    timeLeft: string;
    banner: string;
  };
  onPress?: () => void;
}

export default function HeroCard({ event, onPress }: HeroCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: event.banner }}
        style={styles.image}
        resizeMode="cover"
      />
      {/* <View style={styles.timeTag}>
        <Ionicons name="time-outline" size={14} color={colors.primary[500]} />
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
            <Text variant="body1" color="inverse" style={styles.location}>
              {event.location.address?.split(',')[2] +
                ',' +
                event.location.address?.split(',')[3] || ''}
            </Text>
          </View>
          {/* <View style={styles.right}>
            <Text variant="h2" color="inverse" style={styles.price}>
              ${event.price || 0}
            </Text>
            <Text variant="body1" color="inverse" style={styles.duration}>
              {event.duration}
            </Text>
          </View> */}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function HeroCardSkeleton() {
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
    width: Platform.OS === 'web' ? Math.min(400, width * 0.85) : width - 56,
    height: 280,
    marginRight: 16,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  timeTag: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: colors.primary[500],
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    marginLeft: 6,
    fontWeight: '700',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.overlay.black.stronger,
    padding: 20,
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
    marginBottom: 6,
    // fontSize: 24,
    // fontWeight: '700',
  },
  location: {
    opacity: 0.9,
  },
  right: {
    alignItems: 'flex-end',
  },
  price: {
    marginBottom: 6,
    // fontSize: 22,
    // fontWeight: '700',
  },
  duration: {
    opacity: 0.85,
  },
  // Skeleton styles
  skeleton: {
    backgroundColor: colors.neutral[800],
  },
  skeletonTimeTag: {
    backgroundColor: colors.neutral[700],
  },
  skeletonTimeIcon: {
    width: 14,
    height: 14,
    backgroundColor: colors.neutral[600],
    borderRadius: 7,
  },
  skeletonTimeText: {
    width: 40,
    height: 12,
    backgroundColor: colors.neutral[600],
    borderRadius: 6,
    marginLeft: 6,
  },
  skeletonTitle: {
    width: '80%',
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: 6,
  },
  skeletonLocation: {
    width: '60%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
  skeletonPrice: {
    width: 80,
    height: 22,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: 6,
  },
  skeletonDuration: {
    width: 60,
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
});
