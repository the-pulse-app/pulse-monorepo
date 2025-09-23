import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, Text } from '../../design-system';
import { ActivityCard } from '../../components/cards';

export default function Activities() {
  const router = useRouter();

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  const myActivities = [
    {
      id: '1',
      title: 'TREKKING X LOS ANDES',
      location: {
        address: 'BARILOCHE, Argentina',
        latitude: -41.1335,
        longitude: -71.3103,
      },
      timeLeft: '2 días',
      banner:
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=300&fit=crop',
      price: 'Gratis',
    },
    {
      id: '2',
      title: '21KM',
      location: {
        address: 'BUENOS AIRES, Argentina',
        latitude: -34.6037,
        longitude: -58.3816,
      },
      timeLeft: '1 semana',
      banner:
        'https://plus.unsplash.com/premium_photo-1664304823165-888f56fc101b?q=80&w=1531&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      price: '$5000',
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
              onPress={() => handleActivityPress(activity.id)}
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
    paddingHorizontal: spacing[3],
    paddingBottom: spacing[2],
  },
  title: {
    marginBottom: 4,
  },
  activitiesContainer: {
    paddingHorizontal: spacing[3],
  },
  bottomPadding: {
    height: 100, // Space for tab bar
  },
});
