import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Text } from '../../design-system';

interface Activity {
  id: string;
  title: string;
  location: string;
  date: {
    day: string;
    month: string;
  };
  fullDate: string;
  image: string;
}

interface ActivityCardProps {
  activity: Activity;
  onPress?: () => void;
}

export default function ActivityCard({ activity, onPress }: ActivityCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: activity.image }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Date Badge */}
      <View style={styles.dateBadge}>
        <Text variant="h2" color="inverse" style={styles.dateDay}>
          {activity.date.day}
        </Text>
        <Text variant="caption" color="inverse" style={styles.dateMonth}>
          {activity.date.month}
        </Text>
      </View>

      {/* Activity Info Overlay */}
      <View style={styles.overlay}>
        <View style={styles.info}>
          <Text variant="h2" color="inverse" style={styles.title}>
            {activity.title}
          </Text>
          <Text variant="label-large" color="inverse" style={styles.location}>
            {activity.location}
          </Text>
          <Text variant="caption" color="muted" style={styles.date}>
            {activity.fullDate}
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
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  dateBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 60,
  },
  dateDay: {
    lineHeight: 28,
  },
  dateMonth: {
    marginTop: -2,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    padding: 20,
  },
  info: {
    flex: 1,
  },
  title: {
    marginBottom: 4,
  },
  location: {
    marginBottom: 4,
  },
  date: {
    // Design system handles opacity through 'muted' color
  },
});