import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import {
  categoryControllerFindAllCategories,
  getCategoryControllerFindAllCategoriesQueryKey,
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
  profileControllerGetMyProfile,
  getProfileControllerGetMyProfileQueryKey,
  activityTypeControllerFindAllActivityTypes,
  getActivityTypeControllerFindAllActivityTypesQueryKey,
} from '@pulse/api-client/react';
import type { ActivityResponseDto } from '@pulse/api-client';
import { useAuth } from '../../contexts/AuthContext';
import { colors, spacing, Text } from '../../design-system';
import {
  CategoryCard,
  ActivityCard,
  CategoryCardSkeleton,
  ActivityCardSkeleton,
} from '../../components/cards';
import {
  partitionUpcoming,
  buildActivityTypeSelectors,
} from '../../utils/activities';
import { formatWeekdayShort } from '../../utils/date';

const FALLBACK_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=300&fit=crop';

const PAGE_HORIZONTAL_PADDING = spacing[5]; // 20
const GRID_GAP = spacing[3]; // 12
const CONTENT_MAX_WIDTH = 1280; // cap on very wide web viewports

/** Return number of columns for the activity grid based on viewport width. */
function getColumnCount(width: number): number {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

function SectionHeader({
  title,
  onSeeAll,
}: {
  title: string;
  onSeeAll?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text variant="h2" color="inverse">
        {title}
      </Text>
      {onSeeAll ? (
        <Pressable onPress={onSeeAll} hitSlop={8}>
          <Text variant="body2" style={styles.seeAll}>
            Ver todo
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function ActivityGrid({
  activities,
  columns,
  onPress,
}: {
  activities: ActivityResponseDto[];
  columns: number;
  onPress: (id: string) => void;
}) {
  if (columns === 1) {
    return (
      <View style={styles.verticalList}>
        {activities.map((a) => (
          <View key={a.id} style={styles.singleColItem}>
            <ActivityCard activity={a} onPress={() => onPress(a.id)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={styles.grid}>
      {activities.map((a) => (
        <View
          key={a.id}
          style={[styles.gridItem, { width: `${100 / columns}%` }]}
        >
          <ActivityCard activity={a} onPress={() => onPress(a.id)} />
        </View>
      ))}
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { session, getGreeting, userProfile: authProfile } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const columns = getColumnCount(width);
  const heroCardWidth = useMemo(() => {
    if (columns === 1)
      return Math.min(width - PAGE_HORIZONTAL_PADDING * 2, 420);
    if (columns === 2)
      return Math.min((width - PAGE_HORIZONTAL_PADDING * 2) * 0.55, 460);
    return Math.min((width - PAGE_HORIZONTAL_PADDING * 2) / 3, 460);
  }, [width, columns]);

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
    data: activityTypesData,
    isPending: activityTypesLoading,
    refetch: refetchActivityTypes,
  } = useQuery({
    queryKey: getActivityTypeControllerFindAllActivityTypesQueryKey(),
    queryFn: () => activityTypeControllerFindAllActivityTypes(),
  });

  const {
    data: userProfile,
    error: profileError,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: getProfileControllerGetMyProfileQueryKey(),
    queryFn: () => profileControllerGetMyProfile(),
    retry: false,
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

  const handleActivityPress = useCallback(
    (activityId: string) => {
      router.push(`/activity/${activityId}`);
    },
    [router],
  );

  const handleCategoryPress = useCallback(
    (categoryId: string) => {
      router.push(`/(tabs)/explore?categoryId=${categoryId}`);
    },
    [router],
  );

  const handleActivityTypePress = useCallback(
    (activityTypeId: string) => {
      router.push(`/(tabs)/explore?activityTypeId=${activityTypeId}`);
    },
    [router],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchCategories(),
        refetchUpcoming(),
        refetchActivityTypes(),
        refetchProfile(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [
    refetchCategories,
    refetchUpcoming,
    refetchActivityTypes,
    refetchProfile,
  ]);

  const partitions = useMemo(
    () => partitionUpcoming(upcomingActivitiesData?.activities),
    [upcomingActivitiesData?.activities],
  );

  const activityTypeSelectors = useMemo(
    () =>
      buildActivityTypeSelectors(
        activityTypesData?.activityTypes,
        upcomingActivitiesData?.activities,
      ),
    [activityTypesData?.activityTypes, upcomingActivitiesData?.activities],
  );
  const activityTypesSectionLoading = activityTypesLoading || upcomingLoading;

  const profile = userProfile ?? authProfile;
  const firstName =
    (profile as { firstName?: string; name?: string } | null)?.firstName ??
    (profile as { name?: string } | null)?.name ??
    null;

  const greeting = firstName ? `Buen día, ${firstName}` : getGreeting();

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
      <View style={styles.centerWrap}>
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top, spacing[8]) + spacing[2] },
          ]}
        >
          <Text variant="caption" style={styles.headerDate}>
            {formatWeekdayShort(new Date())}
          </Text>
          <Text variant="h1" color="inverse">
            {greeting}
          </Text>
        </View>

        {/* Hero / Destacados */}
        <View style={styles.heroSection}>
          {upcomingLoading ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.heroContent}
            >
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={[styles.heroItem, { width: heroCardWidth }]}
                >
                  <ActivityCardSkeleton />
                </View>
              ))}
            </ScrollView>
          ) : partitions.highlighted.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.heroContent}
              decelerationRate="fast"
            >
              {partitions.highlighted.map((activity) => (
                <View
                  key={activity.id}
                  style={[styles.heroItem, { width: heroCardWidth }]}
                >
                  <ActivityCard
                    activity={activity}
                    variant="hero"
                    onPress={() => handleActivityPress(activity.id)}
                  />
                </View>
              ))}
            </ScrollView>
          ) : null}
        </View>

        {/* Activity Types */}
        {activityTypesSectionLoading || activityTypeSelectors.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader title="Explora nuevas actividades" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalContent}
            >
              {activityTypesSectionLoading ? (
                <>
                  <CategoryCardSkeleton />
                  <CategoryCardSkeleton />
                  <CategoryCardSkeleton />
                  <CategoryCardSkeleton />
                </>
              ) : (
                activityTypeSelectors.map((type) => (
                  <CategoryCard
                    key={type.id}
                    category={{
                      id: type.id,
                      title: type.name,
                      image: type.image,
                    }}
                    onPress={() => handleActivityTypePress(type.id)}
                  />
                ))
              )}
            </ScrollView>
          </View>
        ) : null}

        {/* Esta semana */}
        {!upcomingLoading && partitions.thisWeek.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader
              title="Esta semana"
              onSeeAll={() => router.push('/(tabs)/explore')}
            />
            <View style={styles.sectionBody}>
              <ActivityGrid
                activities={partitions.thisWeek}
                columns={columns}
                onPress={handleActivityPress}
              />
            </View>
          </View>
        ) : null}

        {/* Categories */}
        <View style={styles.section}>
          <SectionHeader title="Explora por categoría" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalContent}
          >
            {categoriesLoading ? (
              <>
                <CategoryCardSkeleton />
                <CategoryCardSkeleton />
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
                    image: category.banner || FALLBACK_CATEGORY_IMAGE,
                  }}
                  onPress={() => handleCategoryPress(category.id)}
                />
              ))
            )}
          </ScrollView>
        </View>

        {/* Próximamente */}
        <View style={styles.section}>
          <SectionHeader title="Próximamente" />
          <View style={styles.sectionBody}>
            {upcomingLoading ? (
              <View style={styles.verticalList}>
                {[0, 1, 2].map((i) => (
                  <View key={i} style={styles.singleColItem}>
                    <ActivityCardSkeleton />
                  </View>
                ))}
              </View>
            ) : (
              <ActivityGrid
                activities={partitions.later}
                columns={columns}
                onPress={handleActivityPress}
              />
            )}
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  scrollContent: {
    paddingBottom: 100,
  },
  centerWrap: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: PAGE_HORIZONTAL_PADDING,
    paddingBottom: spacing[6],
  },
  headerDate: {
    color: colors.neutral[400],
    marginBottom: spacing[1],
  },
  heroSection: {
    marginBottom: spacing[6],
  },
  heroContent: {
    paddingHorizontal: PAGE_HORIZONTAL_PADDING,
    gap: spacing[3],
  },
  heroItem: {
    // width set inline per breakpoint
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAGE_HORIZONTAL_PADDING,
    marginBottom: spacing[3],
  },
  seeAll: {
    color: colors.primary[500],
    fontWeight: '700',
  },
  sectionBody: {
    paddingHorizontal: PAGE_HORIZONTAL_PADDING,
  },
  horizontalContent: {
    paddingHorizontal: PAGE_HORIZONTAL_PADDING,
  },
  verticalList: {
    width: '100%',
  },
  singleColItem: {
    marginBottom: GRID_GAP,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -GRID_GAP / 2,
  },
  gridItem: {
    paddingHorizontal: GRID_GAP / 2,
    marginBottom: GRID_GAP,
  },
  bottomPadding: {
    height: 60,
  },
});
