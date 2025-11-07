import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, Text, useTheme } from '../../design-system';
import { GroupedActivityCard } from '../../components/cards';
import { SegmentedControl } from '../../components/SegmentedControl';
import { useMyActivities, type GroupedActivity } from '../../hooks/useMyActivities';

export default function Activities() {
  const router = useRouter();
  const theme = useTheme();
  const [selectedSegment, setSelectedSegment] = useState(1);

  const handleActivityPress = (activity: GroupedActivity) => {
    // Navigate to activity orders screen to show all orders for this activity
    // If only one order exists, it will auto-navigate to order details
    router.push(`/activity/${activity.activityId}/orders`);
  };

  // Get activities based on selected segment
  const {
    activities: currentActivities,
    isLoading,
    error,
    refetch,
    isRefetching,
    total,
  } = useMyActivities({
    type: selectedSegment === 0 ? 'past' : 'upcoming'
  });

  console.log('🚀 ~ Activities ~ Debug Info:', {
    isLoading,
    error: error?.message,
    total,
    activitiesCount: currentActivities?.length,
    selectedSegment,
    type: selectedSegment === 0 ? 'past' : 'upcoming',
  });

  console.log('🚀 ~ Activities ~ currentActivities:', {
    segment: selectedSegment === 0 ? 'past' : 'upcoming',
    count: currentActivities?.length,
    activities: currentActivities?.map(a => ({
      id: a.activityId,
      title: a.activityTitle,
      orderCount: a.orderCount,
      totalAmount: a.totalAmount,
    }))
  });

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[400]} />
          <Text variant="body1" color="inverse" style={styles.loadingText}>
            Cargando tus aventuras...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={styles.errorContainer}>
          <Text variant="h2" color="inverse" style={styles.errorTitle}>
            Error al cargar actividades
          </Text>
          <Text variant="body1" color="inverse" style={styles.errorText}>
            No se pudieron cargar tus actividades. Por favor intenta de nuevo.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.scrollView, styles.container]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text variant="h1" color="inverse" style={styles.title}>
          Mis aventuras
        </Text>

        {/* Segmented Control */}
        <View style={styles.segmentedContainer}>
          <SegmentedControl
            options={['Pasadas', 'Próximas']}
            selectedIndex={selectedSegment}
            onSelectionChange={setSelectedSegment}
          />
        </View>
      </View>

      {/* Activities List*/}
      <View style={styles.activitiesContainer}>
        {currentActivities.length === 0 ? (
          <View style={styles.emptyState}>
            <Text variant="h2" color="inverse" style={styles.emptyTitle}>
              {selectedSegment === 0
                ? 'No tienes aventuras pasadas'
                : 'No tienes aventuras próximas'
              }
            </Text>
            <Text variant="body1" color="inverse" style={styles.emptyText}>
              {selectedSegment === 0
                ? 'Cuando completes actividades aparecerán aquí'
                : 'Explora nuevas actividades y reserva tu próxima aventura'
              }
            </Text>
          </View>
        ) : (
          currentActivities.map((activity) => (
            <GroupedActivityCard
              key={activity.activityId}
              activity={activity}
              onPress={() => handleActivityPress(activity)}
            />
          ))
        )}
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
    paddingTop: spacing[14],
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[3],
    paddingBottom: spacing[4],
  },
  segmentedContainer: {
    marginTop: spacing[3],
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
  // Loading State
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  loadingText: {
    marginTop: spacing[3],
    textAlign: 'center',
  },
  // Error State
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  errorTitle: {
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  errorText: {
    textAlign: 'center',
    opacity: 0.8,
  },
  // Empty State
  emptyState: {
    paddingVertical: spacing[8],
    alignItems: 'center',
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.8,
  },
});
