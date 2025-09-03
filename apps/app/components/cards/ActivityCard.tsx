import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Text } from '../../design-system';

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
    image: string;
  };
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
          <Text variant="h2" color="inverse" style={styles.title}>
            {activity.title}
          </Text>
          <Text variant="body1" color="inverse" style={styles.location}>
            {activity.location}
          </Text>
          <Text variant="body2" color="inverse" style={styles.fullDate}>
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
    borderRadius: 12,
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
  overlay: {
    flexDirection: 'row',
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
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  location: {
    fontWeight: '600',
    marginBottom: 4,
    opacity: 0.9,
  },
  fullDate: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.8,
  },
});
