import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { getOrderControllerFindOrderQueryOptions } from '@pulse/api-client/react';
import { colors, spacing, Text, useTheme } from '../../design-system';
import { OrderSummary } from '../../components/OrderSummary';
import { QRActionButton } from '../../components/QRActionButton';

export default function OrderDetails() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const theme = useTheme();

  const {
    data: order,
    isLoading,
    error,
  } = useQuery({
    ...getOrderControllerFindOrderQueryOptions(orderId || ''),
  });

  const handleViewQR = () => {
    router.push(`/order/${orderId}/qr`);
  };

  // Calculate total tickets
  const totalTickets = React.useMemo(() => {
    return order?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  }, [order?.items]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.colors.primary[400]} />
          <Text variant="body1" color="inverse" style={styles.loadingText}>
            Cargando detalles...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <View style={styles.errorContainer}>
            <Text variant="h2" color="inverse" style={styles.errorTitle}>
              Error al cargar orden
            </Text>
            <Text variant="body1" color="inverse" style={styles.errorText}>
              No se pudieron cargar los detalles de la orden.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const activity = order.activity;

  return (
    <View style={styles.container}>
      <View style={styles.headerNav}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Activity Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text variant="h1" color="inverse" style={styles.activityTitle}>
                {activity?.title || 'Actividad'}
              </Text>
              <View style={styles.statusChip}>
                <View
                  style={[
                    styles.statusDot,
                    order.status === 'paid' && styles.statusDotPaid,
                  ]}
                />
                <Text variant="body2" color="inverse" style={styles.statusText}>
                  {order.status === 'paid' ? 'Pagado' : 'Pendiente'}
                </Text>
              </View>
            </View>

            {(activity?.location?.name || activity?.startDate) && (
              <View style={styles.infoRow}>
                <Text variant="body1" color="secondary">
                  {[
                    activity?.location?.name,
                    activity?.startDate &&
                      new Date(activity.startDate).toLocaleDateString('es-AR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      }),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </Text>
              </View>
            )}
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <OrderSummary order={order} />
          </View>

          {/* QR Action Button */}
          <View style={styles.section}>
            <QRActionButton
              ticketCount={totalTickets}
              onPress={handleViewQR}
              disabled={order.status !== 'paid'}
            />
          </View>

          {/* Bottom Padding */}
          <View style={styles.bottomPadding} />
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
  content: {
    flex: 1,
    paddingTop: spacing[24],
    paddingHorizontal: spacing[3],
  },
  header: {
    marginBottom: spacing[6],
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[2],
  },
  activityTitle: {
    flex: 1,
    marginRight: spacing[3],
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[900],
    borderRadius: 12,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
  },
  infoRow: {
    marginBottom: spacing[3],
  },
  section: {
    marginBottom: spacing[4],
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.neutral[600],
    marginRight: spacing[2],
  },
  statusDotPaid: {
    backgroundColor: '#4ADE80',
  },
  statusText: {
    fontSize: 15,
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
  bottomPadding: {
    height: 40,
  },
});
