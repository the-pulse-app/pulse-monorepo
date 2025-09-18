import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { spacing, Text } from '../../design-system';

interface ActivityCardProps {
  activity: {
    id: string;
    title: string;
    location: string;
    date: {
      day: string;
      month: string;
    };
    fullDate: string;
    banner: string; // Changed from 'image' to 'banner'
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
            {activity.date.day}
          </Text>
          <Text variant="body2" color="inverse" style={styles.dateMonth}>
            {activity.date.month}
          </Text>
        </View>

        <View style={styles.info}>
          <Text variant="h2" color="brand">
            {activity.title}
          </Text>
          <Text variant="body2" color="inverse" style={styles.location}>
            {activity.location}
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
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
  dateDay: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  dateMonth: {
    fontSize: 12,
    fontWeight: '600',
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
});
