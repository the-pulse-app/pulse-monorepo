import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
} from '@pulse/api-client/react';
import { colors, spacing } from '../../design-system';
import ActivityCard from '../../components/cards/ActivityCard';
import { ActivityCardSkeleton } from '../../components/cards';

export default function Explore() {
  const router = useRouter();

  const {
    data: upcomingActivitiesData,
    isPending: upcomingLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: getActivityControllerFindUpcomingActivitiesQueryKey(),
    queryFn: () => activityControllerFindUpcomingActivities(),
  });

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  return (
    <ScrollView
      style={styles.scrollView}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />
      }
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
                ...activity,
                date: activity.startDate,
              }}
              onPress={() => handleActivityPress(activity.id.toString())}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
    paddingTop: spacing[14],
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
