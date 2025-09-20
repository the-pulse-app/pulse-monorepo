import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
} from '@pulse/api-client/react';
import { colors, Text } from '../design-system';
import ActivityCard from '../components/cards/ActivityCard';
import { EventCardSkeleton } from '@/components';

export default function ExplorePage() {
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
              <EventCardSkeleton />
              <EventCardSkeleton />
              <EventCardSkeleton />
              <EventCardSkeleton />
              <EventCardSkeleton />
            </>
          ) : (
            upcomingActivitiesData?.activities?.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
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
