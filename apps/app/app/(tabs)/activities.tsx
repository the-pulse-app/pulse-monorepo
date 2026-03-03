import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, Text, useTheme } from '../../design-system';
import { GroupedActivityCard } from '../../components/cards';
import { SegmentedControl } from '../../components/SegmentedControl';
import {
  useMyActivities,
  type GroupedActivity,
} from '../../hooks/useMyActivities';

export default function Activities() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedSegment, setSelectedSegment] = useState(1);

  const handleActivityPress = (activity: GroupedActivity) => {
    if (activity.orderStatus === 'pending' && activity.orderId) {
      router.push(`/order/${activity.orderId}`);
      return;
    }

    router.push(`/activity/${activity.activityId}/items`);
  };

  // Get activities based on selected segment
  const {
    activities: currentActivities,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useMyActivities({
    type: selectedSegment === 0 ? 'past' : 'upcoming',
  });

  // Calculate appropriate top padding based on platform and safe area
  const topPadding =
    Platform.OS === 'web' ? spacing[6] : insets.top + spacing[4];

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      {/* Sticky Header with Title and Segmented Control */}
      <View style={styles.stickyHeader}>
        {/* Title */}
        <View style={styles.titleContainer}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Mis aventuras
          </Text>
        </View>

        {/* Segmented Control */}
        <View style={styles.segmentedContainer}>
          <SegmentedControl
            options={['Pasadas', 'Próximas']}
            selectedIndex={selectedSegment}
            onSelectionChange={setSelectedSegment}
          />
        </View>
      </View>

      {/* Content Area */}
      {isLoading ? (
        <View style={[styles.centerContent, styles.loadingContainer]}>
          <ActivityIndicator size="large" color={theme.colors.primary[400]} />
          <Text variant="body1" color="inverse" style={styles.loadingText}>
            Cargando tus aventuras...
          </Text>
        </View>
      ) : error ? (
        <View style={[styles.centerContent, styles.errorContainer]}>
          <Text variant="h2" color="inverse" style={styles.errorTitle}>
            Error al cargar actividades
          </Text>
          <Text variant="body1" color="inverse" style={styles.errorText}>
            No se pudieron cargar tus actividades. Por favor intenta de nuevo.
          </Text>
        </View>
      ) : (
        /* Scrollable Activities List */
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
          {/* Activities List */}
          <View style={styles.activitiesContainer}>
            {currentActivities.length === 0 ? (
              <View style={styles.emptyState}>
                <Text variant="h2" color="inverse" style={styles.emptyTitle}>
                  {selectedSegment === 0
                    ? 'No tienes aventuras pasadas'
                    : 'No tienes aventuras próximas'}
                </Text>
                <Text variant="body1" color="inverse" style={styles.emptyText}>
                  {selectedSegment === 0
                    ? 'Cuando completes actividades aparecerán aquí'
                    : 'Explora nuevas actividades y reserva tu próxima aventura'}
                </Text>
              </View>
            ) : (
              currentActivities.map((activity) => (
                <GroupedActivityCard
                  key={activity.activityId}
                  activity={activity}
                  onPress={() => handleActivityPress(activity)}
                  onReceiptUploaded={async () => {
                    await refetch();
                  }}
                />
              ))
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  stickyHeader: {
    backgroundColor: colors.neutral[1000],
    paddingBottom: spacing[4],
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  titleContainer: {
    paddingHorizontal: spacing[6],
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  segmentedContainer: {
    paddingHorizontal: spacing[6],
  },
  title: {
    marginBottom: 4,
  },
  activitiesContainer: {
    paddingHorizontal: spacing[3],
    paddingBottom: 60,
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
