import React from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, Text } from '../../design-system';

const { width } = Dimensions.get('window');

interface HeroCardProps {
  event: {
    id: number;
    title: string;
    location: string;
    price: string;
    duration: string;
    timeLeft: string;
    image: string;
  };
  onPress?: () => void;
}

export default function HeroCard({ event, onPress }: HeroCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: event.image }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.timeTag}>
        <Ionicons name="time-outline" size={14} color={colors.primary[500]} />
        <Text variant="caption" color="primary" style={styles.timeText}>
          {event.timeLeft}
        </Text>
      </View>
      <View style={styles.overlay}>
        <View style={styles.info}>
          <View style={styles.left}>
            <Text variant="h2" color="inverse" style={styles.title}>
              {event.title}
            </Text>
            <Text variant="body1" color="inverse" style={styles.location}>
              {event.location}
            </Text>
          </View>
          <View style={styles.right}>
            <Text variant="h2" color="inverse" style={styles.price}>
              ${event.price}
            </Text>
            <Text variant="body1" color="inverse" style={styles.duration}>
              {event.duration}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: width * 0.85,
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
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
});
