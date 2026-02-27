import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../contexts/AuthContext';
import {
  categoryControllerFindAllCategories,
  getCategoryControllerFindAllCategoriesQueryKey,
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
  profileControllerGetMyProfile,
  getProfileControllerGetMyProfileQueryKey,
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
  const { session, getGreeting } = useAuth();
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

  // Get and cache user profile
  const {
    data: userProfile,
    error: profileError,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: getProfileControllerGetMyProfileQueryKey(),
    queryFn: () => profileControllerGetMyProfile(),
    retry: false, // Don't retry on 404 (no profile)
  });

  React.useEffect(() => {
    if (profileLoading) return;

    if (profileError && !userProfile && session && !profileLoading) {
      const isNoProfileError = (profileError as any)?.response?.status === 404;
      if (isNoProfileError) {
        router.replace('/onboarding');
        return;
      }
    }

    if (userProfile && session) {
      AsyncStorage.setItem('userProfile', JSON.stringify(userProfile));
    }
  }, [userProfile, profileError, profileLoading, session, router]);

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  const handleCategoryPress = (categoryId: string) => {
    router.push(`/(tabs)/explore?categoryId=${categoryId}`);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Refetch all queries
      await Promise.all([
        refetchCategories(),
        refetchUpcoming(),
        refetchUpcomingHighlighted(),
        refetchProfile(),
      ]);
    } catch (error) {
    } finally {
      setRefreshing(false);
    }
  }, [
    refetchCategories,
    refetchUpcoming,
    refetchUpcomingHighlighted,
    refetchProfile,
  ]);

  const categories = [
    {
      id: 1,
      title: 'Running',
      image:
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=300&fit=crop',
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      bounces={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header Section */}
      <View style={styles.header}>
        <Text variant="h1" color="inverse" style={styles.greeting}>
          {getGreeting()}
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
          Categorías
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
                onPress={() => handleCategoryPress(category.id)}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* Upcoming Events Section */}
      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Eventos próximos
        </Text>
        <View style={styles.verticalEventsContainer}>
          {upcomingLoading ? (
            <>
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
              <ActivityCardSkeleton />
            </>
          ) : (
            upcomingActivitiesData?.activities?.map((activity) => {
              return (
                <ActivityCard
                  key={activity.id}
                  activity={{
                    id: activity.id.toString(),
                    title: activity.title,
                    date: activity.startDate,
                    location: activity.location || {
                      address: 'Location TBD',
                      latitude: 0,
                      longitude: 0,
                    },
                    locationName: activity.locationName,
                    timeLeft:
                      new Date(activity.date) > new Date()
                        ? `${Math.ceil((new Date(activity.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} días`
                        : 'Event started',
                    banner: (activity.banner as unknown as string) || '',
                    price: 'Free',
                  }}
                  onPress={() => handleActivityPress(activity.id.toString())}
                />
              );
            })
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
    // paddingRight: Platform.OS === 'web' ? 20 : 20,
    // paddingLeft: 0,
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
