import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { spacing, colors, Text } from '../../design-system';
import {
  formatDayNumber,
  formatMonthShort,
  type DateInput,
} from '../../utils/date';

interface ActivityCardProps {
  activity: {
    id: string;
    title: string;
    location: {
      address: string;
      latitude: number;
      longitude: number;
    };
    locationName?: string;
    price?: string;
    distance?: string;
    duration?: string;
    offer?: string;
    timeLeft: string;
    banner: string;
    date: DateInput;
  };
  onPress?: () => void;
}

export default function ActivityCard({ activity, onPress }: ActivityCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: activity.banner }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Activity Info Overlay */}
      <View style={styles.overlay}>
        <View style={styles.dateBadge}>
          <Text variant="h1" color="inverse" style={styles.dateDay}>
            {formatDayNumber(activity.date)}
          </Text>
          <Text variant="h2" color="inverse" style={styles.dateMonth}>
            {formatMonthShort(activity.date)}
          </Text>
        </View>

        <View style={styles.info}>
          <Text variant="h2" color="brand">
            {activity.title.toUpperCase()}
          </Text>
          <Text variant="body2" color="inverse" style={styles.location}>
            {(activity.locationName ||
              activity.location.address
                .split(',')
                .slice(-4)
                .join(',')
                .trim()
            ).toUpperCase()}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 200,
    marginBottom: 16,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.overlay.black.stronger,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[4],
  },
  dateBadge: {
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
  },
  dateDay: {},
  dateMonth: {
    opacity: 0.9,
    marginTop: -2,
  },
  info: {
    flex: 1,
    marginLeft: spacing[6],
  },
  location: {
    fontWeight: '600',
  },
  // Skeleton styles
  skeleton: {
    backgroundColor: colors.neutral[800],
  },
  skeletonOverlay: {
    backgroundColor: colors.neutral[700],
  },
  skeletonDateBadge: {
    backgroundColor: colors.neutral[600],
  },
  skeletonTitle: {
    width: '80%',
    height: 20,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: 4,
  },
  skeletonLocation: {
    width: '60%',
    height: 14,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
});

export function ActivityCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={[styles.image, styles.skeleton]} />

      <View style={[styles.overlay, styles.skeletonOverlay]}>
        <View style={[styles.dateBadge, styles.skeletonDateBadge]}>
          <View
            style={{
              width: 24,
              height: 28,
              backgroundColor: colors.neutral[500],
              borderRadius: 4,
              marginBottom: 2,
            }}
          />
          <View
            style={{
              width: 30,
              height: 12,
              backgroundColor: colors.neutral[500],
              borderRadius: 4,
            }}
          />
        </View>

        <View style={styles.info}>
          <View style={styles.skeletonTitle} />
          <View style={styles.skeletonLocation} />
        </View>
      </View>
    </View>
  );
}
