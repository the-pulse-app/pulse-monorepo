import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
} from '@pulse/api-client/react';
import { colors } from '../../design-system';
import ActivityCard from '../../components/cards/ActivityCard';
import { ActivityCardSkeleton } from '../../components/cards';

export default function Explore() {
  const router = useRouter();

  const { data: upcomingActivitiesData, isPending: upcomingLoading } = useQuery(
    {
      queryKey: getActivityControllerFindUpcomingActivitiesQueryKey(),
      queryFn: () => activityControllerFindUpcomingActivities(),
    },
  );

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.activitiesContainer}>
          {upcomingLoading ? (
            <>
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
            </>
          ) : (
            upcomingActivitiesData?.activities?.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={{
                  id: activity.id.toString(),
                  title: activity.title,
                  location: activity.location || {
                    address: 'Location TBD',
                    latitude: 0,
                    longitude: 0,
                  },
                  timeLeft:
                    new Date(activity.date) > new Date()
                      ? `${Math.ceil((new Date(activity.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} días`
                      : 'Event started',
                  banner:
                    (typeof activity.banner === 'string'
                      ? activity.banner
                      : (activity.banner as any)?.url) ||
                    'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=250&fit=crop',
                  price: 'Free',
                }}
                onPress={() => handleActivityPress(activity.id.toString())}
              />
            ))
          )}
        </View>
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
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    alignItems: 'center',
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.8,
  },
  activitiesContainer: {
    paddingHorizontal: 20,
    paddingBottom: 60,
  },
  loading: {
    textAlign: 'center',
    opacity: 0.7,
  },
});
