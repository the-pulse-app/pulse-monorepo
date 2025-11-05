import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, Text, useTheme } from '../../../design-system';
import { useActivityOrders } from '../../../hooks/useActivityOrders';
import { OrderActivityCard } from '../../../components/cards';

export default function ActivityOrders() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();

  const {
    orders,
    isLoading,
    error,
    hasSingleOrder,
    hasMultipleOrders,
    hasNoOrders,
  } = useActivityOrders({ activityId: id || '' });

  // Auto-navigate if only one order
  useEffect(() => {
    if (hasSingleOrder && orders.length > 0) {
      router.replace(`/order/${orders[0].orderId}`);
    }
  }, [hasSingleOrder, orders, router]);

  const handleOrderPress = (orderId: string) => {
    router.push(`/order/${orderId}`);
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.colors.primary[400]} />
        <Text variant="body1" color="inverse" style={styles.loadingText}>
          Cargando tus órdenes...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={styles.errorContainer}>
          <Text variant="h2" color="inverse" style={styles.errorTitle}>
            Error al cargar órdenes
          </Text>
          <Text variant="body1" color="inverse" style={styles.errorText}>
            No se pudieron cargar tus órdenes. Por favor intenta de nuevo.
          </Text>
        </View>
      </View>
    );
  }

  if (hasNoOrders) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={styles.emptyContainer}>
          <Text variant="h2" color="inverse" style={styles.emptyTitle}>
            No tienes órdenes
          </Text>
          <Text variant="body1" color="inverse" style={styles.emptyText}>
            No se encontraron órdenes para esta actividad.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Selecciona una orden
          </Text>
          <Text variant="body1" color="secondary" style={styles.subtitle}>
            Tienes {orders.length} {orders.length === 1 ? 'orden' : 'órdenes'} para
            esta actividad
          </Text>
        </View>

        <View style={styles.ordersList}>
          {orders.map((order) => (
            <OrderActivityCard
              key={order.orderId}
              activity={order}
              onPress={() => handleOrderPress(order.orderId)}
            />
          ))}
        </View>
      </View>
    </ScrollView>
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
  content: {
    flex: 1,
    paddingTop: spacing[14],
    paddingHorizontal: spacing[3],
    paddingBottom: spacing[6],
  },
  header: {
    marginBottom: spacing[6],
  },
  title: {
    marginBottom: spacing[2],
  },
  subtitle: {
    opacity: 0.8,
  },
  ordersList: {
    gap: spacing[3],
  },
  loadingText: {
    marginTop: spacing[3],
    textAlign: 'center',
  },
  errorContainer: {
    paddingHorizontal: spacing[4],
    alignItems: 'center',
  },
  errorTitle: {
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  errorText: {
    textAlign: 'center',
    opacity: 0.8,
  },
  emptyContainer: {
    paddingHorizontal: spacing[4],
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
