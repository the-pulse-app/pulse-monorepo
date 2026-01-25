import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, Text, useTheme } from '../../../design-system';
import { useActivityOrders } from '../../../hooks/useActivityOrders';
import { OrderActivityCard } from '../../../components/cards';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ActivityOrders() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();

  const {
    orders,
    isLoading,
    error,
    hasSingleOrder,

    hasNoOrders,
  } = useActivityOrders({ activityId: id || '' });

  // Auto-navigate if only one order
  useEffect(() => {
    if (hasSingleOrder && orders.length > 0) {
      router.replace(`/order/${orders[0].id}`);
    }
  }, [hasSingleOrder, orders, router]);

  const handleOrderPress = (orderId: string) => {
    const order = orders.find((item) => item.id === orderId);
    if (order) {
      AsyncStorage.setItem(`order:${orderId}`, JSON.stringify(order));
    }
    router.push(`/order/${orderId}`);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)/activities');
              }
            }}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.colors.primary[400]} />
          <Text variant="body1" color="inverse" style={styles.loadingText}>
            Cargando tus órdenes...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)/activities');
              }
            }}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <View style={styles.errorContainer}>
            <Text variant="h2" color="inverse" style={styles.errorTitle}>
              Error al cargar órdenes
            </Text>
            <Text variant="body1" color="inverse" style={styles.errorText}>
              No se pudieron cargar tus órdenes. Por favor intenta de nuevo.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (hasNoOrders) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)/activities');
              }
            }}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <View style={styles.emptyContainer}>
            <Text variant="h2" color="inverse" style={styles.emptyTitle}>
              No tienes órdenes
            </Text>
            <Text variant="body1" color="inverse" style={styles.emptyText}>
              No se encontraron órdenes para esta actividad.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerNav}>
        <TouchableOpacity
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(tabs)/activities');
            }
          }}
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      <View style={styles.headerContent}>
        <Text variant="h1" color="inverse" style={styles.title}>
          {orders[0]?.activity?.title || 'Selecciona una orden'}
        </Text>
        <Text variant="body1" color="secondary" style={styles.subtitle}>
          Tienes {orders.length} {orders.length === 1 ? 'orden' : 'órdenes'}{' '}
          para esta actividad
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
          <View style={styles.ordersList}>
            {orders
              .slice()
              .sort((a, b) => {
                const getStart = (orderItem: typeof a) => {
                  const slotStart = orderItem.items?.find(
                    (item) => item.scheduleSlot?.startDate,
                  )?.scheduleSlot?.startDate;
                  return slotStart ?? orderItem.activity?.startDate ?? null;
                };
                const aStart = getStart(a);
                const bStart = getStart(b);
                if (!aStart && !bStart) return 0;
                if (!aStart) return 1;
                if (!bStart) return -1;
                return new Date(aStart).getTime() - new Date(bStart).getTime();
              })
              .map((order) => (
              <OrderActivityCard
                key={order.id}
                order={order}
                onPress={() => handleOrderPress(order.id)}
              />
              ))}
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
  headerNav: {
    position: 'absolute',
    top: spacing[14],
    left: spacing[3],
    right: spacing[3],
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  headerContent: {
    paddingTop: spacing[24],
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
  },
  title: {
    marginBottom: spacing[2],
  },
  subtitle: {
    opacity: 0.8,
  },
  scrollContent: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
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
