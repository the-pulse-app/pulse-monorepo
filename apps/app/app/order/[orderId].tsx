import React, { useEffect, useState } from 'react';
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
import { QRGalleryModal } from '../../components/QRGalleryModal';
import { BankTransferDetails } from '../../components/BankTransferDetails';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OrderResponseDto } from '@pulse/api-client';
import { useAuth } from '../../contexts/AuthContext';

export default function OrderDetails() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { userProfile } = useAuth();
  const [isQRModalVisible, setIsQRModalVisible] = useState(false);
  const [cachedOrder, setCachedOrder] = useState<OrderResponseDto | null>(null);
  const [hasCheckedCache, setHasCheckedCache] = useState(false);

  const {
    data: orderResponse,
    isLoading: isOrderLoading,
    error,
    refetch,
  } = useQuery({
    ...getOrderControllerFindOrderQueryOptions(orderId || ''),
    enabled: hasCheckedCache && !cachedOrder,
  });

  useEffect(() => {
    const loadCachedOrder = async () => {
      if (!orderId) {
        return;
      }
      const cached = await AsyncStorage.getItem(`order:${orderId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as OrderResponseDto;
          setCachedOrder(parsed);
        } catch {
          // ignore cache parse errors
        }
      }
      setHasCheckedCache(true);
    };

    loadCachedOrder();
  }, [orderId]);

  const order = orderResponse ?? cachedOrder;
  const bankTransferInstructionsMarkdown =
    typeof order?.activity?.bankTransferInstructionsMarkdown === 'string'
      ? order.activity.bankTransferInstructionsMarkdown
      : null;

  const handleViewQR = () => {
    if (!qrEnabled) return;
    setIsQRModalVisible(true);
  };

  const handleCloseQRModal = () => {
    setIsQRModalVisible(false);
  };

  const ownedItems = React.useMemo(() => {
    const profileId = userProfile?.id;
    if (!order?.items || !profileId) return [];

    return order.items.filter((item) => {
      if (item.ownerUserId) {
        return item.ownerUserId === profileId;
      }

      // Legacy fallback for records without explicit owner on item.
      return order.userId === profileId;
    });
  }, [order?.items, order?.userId, userProfile?.id]);

  const qrEnabled = order?.status === 'approved' && ownedItems.length > 0;

  const qrOrder = React.useMemo(() => {
    if (!order) return null;
    return {
      ...order,
      items: ownedItems,
    };
  }, [order, ownedItems]);

  const totalTickets = React.useMemo(() => {
    return ownedItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [ownedItems]);

  if ((isOrderLoading || !hasCheckedCache) && !order) {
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
            Cargando detalles...
          </Text>
        </View>
      </View>
    );
  }

  if (error && !order) {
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

  if (!order) {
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
          <Text variant="body1" color="inverse">
            No encontramos la orden.
          </Text>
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
                {activity?.locationName ? (
                  <Text variant="body1" color="muted">
                    {activity.locationName}
                  </Text>
                ) : null}
                {dateLabel ? (
                  <Text variant="body2" color="secondary">
                    {dateLabel}
                  </Text>
                ) : null}
              </View>
            )}
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <View style={styles.summaryCard}>
              <OrderSummary order={order} />
            </View>
          </View>

          {order.paymentMethod === 'bank_transfer' &&
          order.externalTotal > 0 ? (
            <View style={styles.section}>
              <BankTransferDetails
                orderId={order.id}
                instructionsMarkdown={bankTransferInstructionsMarkdown}
                hasReceipt={order.hasBankTransferReceipt}
                isPending={order.status === 'pending'}
                onUploaded={async () => {
                  await refetch();
                }}
              />
            </View>
          ) : null}

          {/* QR Action Button */}
          <View style={styles.section}>
            <QRActionButton
              ticketCount={totalTickets}
              onPress={handleViewQR}
              disabled={!qrEnabled}
            />
          </View>

          {/* Bottom Padding */}
          <View style={styles.bottomPadding} />
        </View>
      </ScrollView>

      {/* QR Gallery Modal */}
      {qrOrder && (
        <QRGalleryModal
          visible={isQRModalVisible}
          onClose={handleCloseQRModal}
          order={qrOrder}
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
