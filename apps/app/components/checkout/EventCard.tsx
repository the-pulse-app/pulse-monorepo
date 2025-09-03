import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { useTheme, Text } from '../../design-system';

interface EventCardProps {
  title: string;
  date: string;
  time: string;
  location: string;
  imageUri: string;
}

export default function EventCard({
  title,
  date,
  time,
  location,
  imageUri,
}: EventCardProps) {
  const theme = useTheme();

  return (
    <View style={[styles.eventCard, { backgroundColor: theme.colors.neutral[900] + '1A' }]}>
      <Image
        source={{ uri: imageUri }}
        style={[styles.eventImage, { borderRadius: theme.borderRadius.md }]}
        resizeMode="cover"
      />
      <View style={styles.eventInfo}>
        <Text variant="h1" color="inverse" style={styles.eventTitle}>
          {title}
        </Text>
        <Text variant="body1" color="inverse" style={styles.eventDate}>
          {date}
        </Text>
        <Text variant="body1" color="inverse" style={styles.eventTime}>
          {time}
        </Text>
        <Text variant="body1" color="inverse" style={styles.eventLocation}>
          {location}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  eventCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  eventImage: {
    width: 80,
    height: 80,
    marginRight: 16,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  eventDate: {
    marginBottom: 2,
    opacity: 0.9,
  },
  eventTime: {
    marginBottom: 2,
    opacity: 0.9,
  },
  eventLocation: {
    opacity: 0.9,
  },
});