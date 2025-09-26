import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import {
  categoryControllerFindAllCategories,
  getCategoryControllerFindAllCategoriesQueryKey,
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
} from '@pulse/api-client/react';
import { colors, Text } from '../../design-system';
import {
  HeroCard,
  CategoryCard,
  ActivityCard,
  HeroCardSkeleton,
  CategoryCardSkeleton,
  ActivityCardSkeleton,
} from '../../components/cards';
import { useQuery } from '@tanstack/react-query';

export default function Home() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  // TODO: Review why this query needs to be called separately
  const {
    data: categoriesData,
    isPending: categoriesLoading,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: getCategoryControllerFindAllCategoriesQueryKey(),
    queryFn: () => categoryControllerFindAllCategories(),
  });

  const {
    data: upcomingActivitiesData,
    isPending: upcomingLoading,
    refetch: refetchUpcoming,
  } = useQuery({
    queryKey: getActivityControllerFindUpcomingActivitiesQueryKey(),
    queryFn: () => activityControllerFindUpcomingActivities(),
  });

  const {
    data: upcomingActivitiesDataHighlighted,
    isPending: upcomingLoadingHighlighted,
    refetch: refetchUpcomingHighlighted,
  } = useQuery({
    queryKey: getActivityControllerFindUpcomingActivitiesQueryKey(),
    queryFn: () => activityControllerFindUpcomingActivities(), //todo add { highlighted: true }
  });

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  const onRefresh = useCallback(async () => {
    console.log('Pull-to-refresh triggered'); // Debug log
    setRefreshing(true);
    try {
      // Refetch all queries
      await Promise.all([
        refetchCategories(),
        refetchUpcoming(),
        refetchUpcomingHighlighted(),
      ]);
      console.log('Refresh completed'); // Debug log
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchCategories, refetchUpcoming, refetchUpcomingHighlighted]);

  const categories = [
    {
      id: 1,
      title: 'Running',
      image:
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=300&fit=crop',
    },
    {
      id: 2,
      title: 'Trail',
      image:
        'https://images.unsplash.com/photo-1551632811-561732d1e306?w=300&h=300&fit=crop',
    },
    {
      id: 3,
      title: 'Triatlon',
      image:
        'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=300&h=300&fit=crop',
    },
    {
      id: 4,
      title: 'Kite',
      image:
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=300&fit=crop',
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header Section */}
      <View style={styles.header}>
        <Text variant="h1" color="inverse" style={styles.greeting}>
          Hola, Eloisa!
        </Text>
        <Text variant="body1" color="inverse" style={styles.subtitle}>
          Eventos destacados cerca de ti
        </Text>
      </View>

      {/* Hero Carousel */}
      <View style={styles.heroContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          style={styles.heroScroll}
          contentContainerStyle={styles.heroContent}
        >
          {upcomingLoadingHighlighted ? (
            <>
              <HeroCardSkeleton />
              <HeroCardSkeleton />
              <HeroCardSkeleton />
            </>
          ) : (
            upcomingActivitiesDataHighlighted?.activities?.map((activity) => (
              <HeroCard
                key={activity.id}
                event={{
                  id: Number(activity.id),
                  title: activity.title,
                  location: activity.location || {
                    address: 'Location TBD',
                    latitude: 0,
                    longitude: 0,
                  },
                  price: 'Free',
                  duration: '1 día',
                  timeLeft:
                    new Date(activity.date) > new Date()
                      ? `${Math.ceil((new Date(activity.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} días`
                      : 'Event started',
                  banner:
                    (typeof activity.banner === 'string'
                      ? activity.banner
                      : (activity.banner as any)?.url) ||
                    'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=400&fit=crop',
                }}
                onPress={() => handleActivityPress(activity.id.toString())}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* Categories Section */}
      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Categorias
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.horizontalScroll}
          contentContainerStyle={styles.horizontalContent}
        >
          {categoriesLoading ? (
            <>
              <CategoryCardSkeleton />
              <CategoryCardSkeleton />
              <CategoryCardSkeleton />
            </>
          ) : (
            categoriesData?.categories?.map((category) => (
              <CategoryCard
                key={category.id}
                category={{
                  id: category.id,
                  title: category.name,
                  image: category.banner || categories[0].image,
                }}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* Upcoming Events Section */}
      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Eventos proximos
        </Text>
        <View style={styles.verticalEventsContainer}>
          {upcomingLoading ? (
            <>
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
      </View>

      {/* Bottom padding for tab bar */}
      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  scrollContent: {
    paddingBottom: 100, // Ensure enough content for pull-to-refresh
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60, // Increased to account for status bar
    paddingBottom: 16,
  },
  greeting: {
    marginBottom: 4,
  },
  subtitle: {
    opacity: 0.8,
  },
  heroContainer: {
    marginBottom: 24,
  },
  heroScroll: {
    paddingLeft: 20,
  },
  heroContent: {
    paddingRight: 40, // Increased padding to allow scrolling to the very end
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  horizontalScroll: {
    paddingLeft: 20,
  },
  horizontalContent: {
    paddingRight: 20,
  },
  verticalEventsContainer: {
    paddingHorizontal: 20,
  },
  bottomPadding: {
    height: 60, // Space for tab bar
  },
});
