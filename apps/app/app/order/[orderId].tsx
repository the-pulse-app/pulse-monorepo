import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  orderControllerFindOrder,
  getOrderControllerFindOrderQueryOptions,
} from '@pulse/api-client/react';
import { colors, spacing, Text, useTheme } from '../../design-system';
import { OrderSummary } from '../../components/OrderSummary';
import { QRActionButton } from '../../components/QRActionButton';

export default function OrderDetails() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const theme = useTheme();

  const { data: order, isLoading, error } = useQuery({
    ...getOrderControllerFindOrderQueryOptions(orderId || ''),
  });

  const handleViewQR = () => {
    router.push(`/order/${orderId}/qr`);
  };

  // Calculate total tickets
  const totalTickets = React.useMemo(() => {
    return (
      order?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0
    );
  }, [order?.items]);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.colors.primary[400]} />
        <Text variant="body1" color="inverse" style={styles.loadingText}>
          Cargando detalles...
        </Text>
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={styles.errorContainer}>
          <Text variant="h2" color="inverse" style={styles.errorTitle}>
            Error al cargar orden
          </Text>
          <Text variant="body1" color="inverse" style={styles.errorText}>
            No se pudieron cargar los detalles de la orden.
          </Text>
        </View>
      </View>
    );
  }

  const activity = order.activity;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Activity Header */}
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.activityTitle}>
            {activity?.title || 'Actividad'}
          </Text>

          {activity?.startDate && (
            <View style={styles.infoRow}>
              <Text variant="body1" color="secondary">
                {new Date(activity.startDate).toLocaleDateString('es-AR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
            </View>
          )}

          {/* Activity Banner */}
          {activity?.banner && (
            <View style={styles.bannerContainer}>
              <Image
                source={{ uri: activity.banner }}
                style={styles.banner}
                resizeMode="cover"
              />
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

        {/* Order Info */}
        <View style={styles.section}>
          <View style={styles.infoCard}>
            <Text variant="body2" color="secondary" style={styles.infoLabel}>
              Número de orden
            </Text>
            <Text variant="body1" color="inverse" style={styles.infoValue}>
              {orderId?.slice(-8).toUpperCase()}
            </Text>

            <View style={styles.infoDivider} />

            <Text variant="body2" color="secondary" style={styles.infoLabel}>
              Estado
            </Text>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  order.status === 'paid' && styles.statusDotPaid,
                ]}
              />
              <Text
                variant="body2"
                color="inverse"
                style={styles.statusText}
              >
                {order.status === 'paid' ? 'Pagado' : 'Pendiente'}
              </Text>
            </View>

            <View style={styles.infoDivider} />

            <Text variant="body2" color="secondary" style={styles.infoLabel}>
              Fecha de compra
            </Text>
            <Text variant="body1" color="inverse" style={styles.infoValue}>
              {new Date(order.date).toLocaleDateString('es-AR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
        </View>

        {/* Bottom Padding */}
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
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingTop: spacing[14],
    paddingHorizontal: spacing[3],
  },
  header: {
    marginBottom: spacing[6],
  },
  activityTitle: {
    marginBottom: spacing[2],
  },
  infoRow: {
    marginBottom: spacing[3],
  },
  bannerContainer: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: spacing[3],
  },
  banner: {
    width: '100%',
    height: '100%',
  },
  section: {
    marginBottom: spacing[4],
  },
  infoCard: {
    backgroundColor: colors.neutral[900],
    borderRadius: 16,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },
  infoLabel: {
    marginBottom: spacing[1],
    opacity: 0.7,
  },
  infoValue: {
    marginBottom: spacing[3],
  },
  infoDivider: {
    height: 1,
    backgroundColor: colors.neutral[800],
    marginVertical: spacing[3],
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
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