import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  activityControllerFindActivities,
  getActivityControllerFindActivitiesQueryKey,
} from '@pulse/api-client/react';
import { colors, spacing } from '../../design-system';
import ActivityCard from '../../components/cards/ActivityCard';
import { ActivityCardSkeleton } from '../../components/cards';
import SearchBar from '../../components/ui/SearchBar';
import FilterChipsContainer from '../../components/ui/FilterChipsContainer';
import CategoryFilter from '../../components/filters/CategoryFilter';
import ActivityTypeFilter from '../../components/filters/ActivityTypeFilter';

interface FilterState {
  searchTerm: string;
  selectedCategories: string[];
  selectedActivityTypes: string[];
}

const GRID_GAP = spacing[3];
const CONTENT_MAX_WIDTH = 1280;

function getColumnCount(width: number): number {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

export default function Explore() {
  const router = useRouter();
  const { categoryId, activityTypeId } = useLocalSearchParams<{
    categoryId?: string;
    activityTypeId?: string;
  }>();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const columns = getColumnCount(windowWidth);

  // Consolidated filter state
  const [filters, setFilters] = useState<FilterState>({
    searchTerm: '',
    selectedCategories: categoryId ? categoryId.split(',') : [],
    selectedActivityTypes: activityTypeId ? activityTypeId.split(',') : [],
  });

  // Build query parameters
  const [debouncedSelections, setDebouncedSelections] = useState<{
    categories: string[];
    activityTypes: string[];
  }>({
    categories: filters.selectedCategories,
    activityTypes: filters.selectedActivityTypes,
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSelections({
        categories: filters.selectedCategories,
        activityTypes: filters.selectedActivityTypes,
      });
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [filters.selectedCategories, filters.selectedActivityTypes]);

  const queryParams = useMemo(() => {
    const params: any = {};

    if (debouncedSelections.categories.length > 0) {
      params.categoryId = debouncedSelections.categories.join(',');
    }

    if (debouncedSelections.activityTypes.length > 0) {
      params.activityTypeId = debouncedSelections.activityTypes.join(',');
    }

    return params;
  }, [debouncedSelections]);

  const activityQueryParams = useMemo(
    () => ({
      ...queryParams,
      upcoming: true,
    }),
    [queryParams],
  );

  const {
    data: activitiesData,
    isPending: activitiesLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: getActivityControllerFindActivitiesQueryKey(activityQueryParams),
    queryFn: () => activityControllerFindActivities(activityQueryParams),
  });

  // Consolidated filter handler
  const updateFilters = useCallback((updates: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  // Debounced search
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(filters.searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [filters.searchTerm]);

  // Update filters when URL parameter changes
  useEffect(() => {
    if (categoryId) {
      setFilters((prev) => ({
        ...prev,
        selectedCategories: categoryId.split(','),
      }));
    }
  }, [categoryId]);

  useEffect(() => {
    if (activityTypeId) {
      setFilters((prev) => ({
        ...prev,
        selectedActivityTypes: activityTypeId.split(','),
      }));
    }
  }, [activityTypeId]);

  // Client-side filtering for search term and activity types
  const filteredActivities = useMemo(() => {
    let activities = activitiesData?.activities || [];

    // Filter by search term
    if (debouncedSearchTerm.trim()) {
      const searchLower = debouncedSearchTerm.toLowerCase();
      activities = activities.filter(
        (activity) =>
          activity.title?.toLowerCase().includes(searchLower) ||
          (activity.description &&
            typeof activity.description === 'object' &&
            'toString' in activity.description &&
            activity.description
              .toString()
              .toLowerCase()
              .includes(searchLower)),
      );
    }

    // Note: Activity type filtering is now handled server-side via API

    return activities;
  }, [activitiesData?.activities, debouncedSearchTerm]);

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  // Calculate appropriate top padding based on platform and safe area
  const topPadding =
    Platform.OS === 'web' ? spacing[6] : insets.top + spacing[4];

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      {/* Sticky Header with Search and Filters */}
      <View style={styles.stickyHeader}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <SearchBar
            value={filters.searchTerm}
            onChangeText={(searchTerm) => updateFilters({ searchTerm })}
            placeholder="¿Qué aventura buscás hoy?"
          />
        </View>

        {/* Filter Chips */}
        <FilterChipsContainer>
          <CategoryFilter
            selectedCategories={filters.selectedCategories}
            onCategoriesChange={(selectedCategories) =>
              updateFilters({ selectedCategories })
            }
          />
          <ActivityTypeFilter
            selectedActivityTypes={filters.selectedActivityTypes}
            onActivityTypesChange={(selectedActivityTypes) =>
              updateFilters({ selectedActivityTypes })
            }
          />
          {/* <MapFilter showMap={showMap} onMapToggle={handleMapToggle} /> */}
        </FilterChipsContainer>
      </View>

      {/* Scrollable Activities List */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetch()}
          />
        }
      >
        <View style={styles.centerWrap}>
          <View style={styles.activitiesContainer}>
            {activitiesLoading ? (
              columns === 1 ? (
                <>
                  <View style={styles.singleColItem}>
                    <ActivityCardSkeleton />
                  </View>
                  <View style={styles.singleColItem}>
                    <ActivityCardSkeleton />
                  </View>
                  <View style={styles.singleColItem}>
                    <ActivityCardSkeleton />
                  </View>
                  <View style={styles.singleColItem}>
                    <ActivityCardSkeleton />
                  </View>
                </>
              ) : (
                <View style={styles.grid}>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <View
                      key={i}
                      style={[styles.gridItem, { width: `${100 / columns}%` }]}
                    >
                      <ActivityCardSkeleton />
                    </View>
                  ))}
                </View>
              )
            ) : columns === 1 ? (
              filteredActivities?.map((activity) => (
                <View key={activity.id} style={styles.singleColItem}>
                  <ActivityCard
                    activity={activity}
                    onPress={() => handleActivityPress(activity.id.toString())}
                  />
                </View>
              ))
            ) : (
              <View style={styles.grid}>
                {filteredActivities?.map((activity) => (
                  <View
                    key={activity.id}
                    style={[styles.gridItem, { width: `${100 / columns}%` }]}
                  >
                    <ActivityCard
                      activity={activity}
                      onPress={() =>
                        handleActivityPress(activity.id.toString())
                      }
                    />
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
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
  searchContainer: {
    paddingHorizontal: spacing[6],
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  centerWrap: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  activitiesContainer: {
    paddingHorizontal: spacing[3],
    paddingBottom: 60,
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
  loading: {
    textAlign: 'center',
    opacity: 0.7,
  },
});
