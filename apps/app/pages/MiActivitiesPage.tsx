import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { colors, Text } from '../design-system';
import { ActivityCard } from '../components/cards';

interface MiActivitiesPageProps {
  onActivityPress?: (activityId: string) => void;
}

export default function MiActivitiesPage({
  onActivityPress,
}: MiActivitiesPageProps) {
  const myActivities = [
    {
      id: '1',
      title: 'TREKKING X LOS ANDES',
      location: 'BARILOCHE',
      date: {
        day: '17',
        month: 'SEP',
      },
      fullDate: 'SEPTIEMBRE 2025',
      image:
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=300&fit=crop',
    },
    {
      id: '2',
      title: '21KM',
      location: 'BUENOS AIRES',
      date: {
        day: '20',
        month: 'OCT',
      },
      fullDate: 'OCTUBRE 2025',
      image:
        'https://images.unsplash.com/photo-1594736797933-d0f06ba30ea1?w=800&h=300&fit=crop',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Mis proximas aventuras
          </Text>
        </View>

        {/* Activities List */}
        <View style={styles.activitiesContainer}>
          {myActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onPress={() => onActivityPress?.(activity.id)}
            />
          ))}
        </View>

        {/* Bottom padding for tab bar */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  title: {
    marginBottom: 4,
  },
  activitiesContainer: {
    paddingHorizontal: 20,
  },
  bottomPadding: {
    height: 100, // Space for tab bar
  },
});
