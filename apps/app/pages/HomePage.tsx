import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import {
  useCategoryControllerFindAllCategories,
  categoryControllerFindAllCategories,
  useActivityControllerFindUpcomingActivities,
  getCategoryControllerFindAllCategoriesQueryKey,
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
  getProfileControllerGetMyProfileQueryKey,
  profileControllerGetMyProfile,
} from '@pulse/api-client/react';
import { colors, Text } from '../design-system';
import {
  HeroCard,
  CategoryCard,
  ActivityCard,
  HeroCardSkeleton,
  CategoryCardSkeleton,
  ActivityCardSkeleton,
} from '../components/cards';
import { useQuery } from '@tanstack/react-query';

export default function HomePage() {
  const router = useRouter();

  // TODO: Review why this query needs to be called separately
  const { data: categoriesData, isPending: categoriesLoading } = useQuery({
    queryKey: getCategoryControllerFindAllCategoriesQueryKey(),
    queryFn: () => categoryControllerFindAllCategories(),
  });

  const { data: upcomingActivitiesData, isPending: upcomingLoading } = useQuery(
    {
      queryKey: getActivityControllerFindUpcomingActivitiesQueryKey(),
      queryFn: () => activityControllerFindUpcomingActivities(),
    },
  );

  const {
    data: upcomingActivitiesDataHighlighted,
    isPending: upcomingLoadingHighlighted,
  } = useQuery({
    queryKey: getActivityControllerFindUpcomingActivitiesQueryKey(),
    queryFn: () => activityControllerFindUpcomingActivities(), //todo add { highlighted: true }
  });

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };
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

  const heroEvents = [
    {
      id: 1,
      title: 'Ultra Trail Patagonia',
      location: 'Torres del Paine',
      price: '750.000',
      duration: '7 dias',
      timeLeft: '5 días',
      image:
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=400&fit=crop',
    },
    {
      id: 2,
      title: 'Marathon Buenos Aires',
      location: 'Puerto Madero',
      price: '120.000',
      duration: '1 día',
      timeLeft: '10 días',
      image:
        'https://plus.unsplash.com/premium_photo-1664304823165-888f56fc101b?q=80&w=1531&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
    {
      id: 3,
      title: 'Surf Camp Floripa',
      location: 'Santa Catarina',
      price: '450.000',
      duration: '5 días',
      timeLeft: '15 días',
      image:
        'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&h=400&fit=crop',
    },
  ];

  const upcomingEvents = [
    {
      id: 1,
      title: 'Kitetrip',
      location: 'brasil',
      price: '500.000',
      duration: '3 dias',
      timeLeft: '3 días',
      image:
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=250&fit=crop',
    },
    {
      id: 2,
      title: 'Trekking',
      location: 'Bariloche',
      distance: '30km',
      offer: 'oferta actual',
      timeLeft: '2h23min',
      image:
        'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400&h=250&fit=crop',
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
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
            upcomingActivitiesDataHighlighted?.activities?.map((event) => (
              <HeroCard
                key={event.id}
                event={event}
                onPress={() => handleActivityPress(event.id.toString())}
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
                  image: categories[0].image,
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
                  date: {
                    day: new Date(activity.date).getDate().toString(),
                    month: new Date(activity.date)
                      .toLocaleDateString('en', { month: 'short' })
                      .toUpperCase(),
                  },
                  fullDate: activity.date,
                  banner:
                    activity.banner ||
                    'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=250&fit=crop',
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
    flexGrow: 1,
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
