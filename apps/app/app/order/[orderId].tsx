import React, { useState } from 'react';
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
import { useQuery } from '@tanstack/react-query';
import { getOrderControllerFindOrderQueryOptions } from '@pulse/api-client/react';
import { borderRadius, colors, spacing, Text, useTheme } from '../../design-system';
import { OrderSummary } from '../../components/OrderSummary';
import { QRActionButton } from '../../components/QRActionButton';
import { QRGalleryModal } from '../../components/QRGalleryModal';

export default function OrderDetails() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const theme = useTheme();
  const [isQRModalVisible, setIsQRModalVisible] = useState(false);

  const {
    data: order,
    isLoading,
    error,
  } = useQuery({
    ...getOrderControllerFindOrderQueryOptions(orderId || ''),
  });

  const handleViewQR = () => {
    setIsQRModalVisible(true);
  };

  const handleCloseQRModal = () => {
    setIsQRModalVisible(false);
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
  const scheduleSlot = order.items?.find(
    (item) => item.scheduleSlot?.startDate && item.scheduleSlot?.endDate,
  )?.scheduleSlot;
  const displayStart = scheduleSlot?.startDate ?? activity?.startDate ?? null;
  const displayEnd = scheduleSlot?.endDate ?? activity?.endDate ?? null;
  const formatDateRange = (start?: string | null, end?: string | null) => {
    if (!start) {
      return null;
    }
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : null;
    const currentYear = new Date().getFullYear();
    const includeYear =
      startDate.getFullYear() !== currentYear ||
      (endDate && endDate.getFullYear() !== currentYear);

    const dateOptions: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long',
      ...(includeYear ? { year: 'numeric' } : {}),
    };
    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
    };

    const startLabel = `${startDate.toLocaleDateString(
      'es-AR',
      dateOptions,
    )} · ${startDate.toLocaleTimeString('es-AR', timeOptions)}`;

    if (!endDate) {
      return startLabel;
    }

    const endLabel = `${endDate.toLocaleDateString(
      'es-AR',
      dateOptions,
    )} · ${endDate.toLocaleTimeString('es-AR', timeOptions)}`;

    return `${startLabel} - ${endLabel}`;
  };
  const dateLabel = formatDateRange(displayStart, displayEnd);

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
            </View>

            {(activity?.location?.name || dateLabel) && (
              <View style={styles.infoRow}>
                <Text variant="body2" color="muted" style={styles.infoText}>
                  {[
                    activity?.locationName,
                    dateLabel,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </Text>
              </View>
            )}
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <View style={styles.summaryCard}>
              <OrderSummary order={order} />
            </View>
          </View>

          {/* QR Action Button */}
          <View style={styles.section}>
            <QRActionButton
              ticketCount={totalTickets}
              onPress={handleViewQR}
              disabled={order.status !== 'approved'}
            />
          </View>

          {/* Bottom Padding */}
          <View style={styles.bottomPadding} />
        </View>
      </ScrollView>

      {/* QR Gallery Modal */}
      {order && (
        <QRGalleryModal
          visible={isQRModalVisible}
          onClose={handleCloseQRModal}
          order={order}
        />
      )}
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
    paddingHorizontal: spacing[5],
  },
  header: {
    marginBottom: spacing[6],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing[2],
    gap: spacing[2],
  },
  activityTitle: {
    flexShrink: 1,
  },
  infoRow: {
    marginBottom: spacing[3],
  },
  infoText: {
    opacity: 0.7,
  },
  section: {
    marginBottom: spacing[4],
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
