import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { colors, spacing, Text, useTheme } from '../../design-system';
import { ActivityCard } from '../../components/cards';

import {
  getOrderControllerGetMyActivitiesQueryKey,
  orderControllerGetMyActivities,
} from '@pulse/api-client/react';

export default function Activities() {
  const router = useRouter();
  const theme = useTheme();

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  const {
    // data: myActivities = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: getOrderControllerGetMyActivitiesQueryKey(),
    queryFn: () => orderControllerGetMyActivities(),
  });

  const myActivites = [];
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[400]} />
          <Text variant="body1" color="inverse" style={styles.loadingText}>
            Cargando tus aventuras...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text variant="h2" color="inverse" style={styles.errorTitle}>
            Error al cargar actividades
          </Text>
          <Text variant="body1" color="inverse" style={styles.errorText}>
            No se pudieron cargar tus actividades. Por favor intenta de nuevo.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Mis proximas aventuras
          </Text>
        </View>

        {/* Activities List*/}
        <View style={styles.activitiesContainer}>
          {myActivities?.length === 0 ? (
            <View style={styles.emptyState}>
              <Text variant="h2" color="inverse" style={styles.emptyTitle}>
                No tienes aventuras registradas
              </Text>
              <Text variant="body1" color="inverse" style={styles.emptyText}>
                Explora nuevas actividades y reserva tu próxima aventura
              </Text>
            </View>
          ) : (
            myActivities?.map((order: any) => (
              <ActivityCard
                key={order.activity.id}
                activity={order.activity}
                onPress={() => handleActivityPress(order.activity.id)}
              />
            ))
          )}
        </View>

        {/* Bottom padding for tab bar */}
        <View style={styles.bottomPadding} />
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
  header: {
    paddingHorizontal: spacing[3],
    paddingBottom: spacing[2],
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
