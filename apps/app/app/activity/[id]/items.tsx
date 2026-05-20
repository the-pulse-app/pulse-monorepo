import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  colors,
  spacing,
  Text,
  useTheme,
  borderRadius,
  useSnackbar,
} from '../../../design-system';
import Button from '../../../components/ui/Button';
import { useMyActivityItems } from '../../../hooks/useMyActivityItems';
import { useActivityOrders } from '../../../hooks/useActivityOrders';
import { QRCodeDisplay } from '../../../components/QRCodeDisplay';
import { formatTimeDayMonthLong } from '../../../utils';
import {
  activityControllerFindActivityById,
  orderItemControllerAssignSchedule,
  type OrderItemActivityItemDto,
} from '@pulse/api-client/react';
import type {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@pulse/api-client';
import ScheduleSlotSelector from '../../../components/checkout/ScheduleSlotSelector';
import iconImage from '@/assets/icon.png';

const toDate = (value?: unknown) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value !== 'string') return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const hasFutureActiveScheduleSlot = (schedules: ScheduleResponseDto[]) => {
  const now = Date.now();

  return schedules.some((schedule) =>
    schedule.slots.some((slot) => {
      const start = toDate(slot.startDate);
      return !!start && start.getTime() > now && slot.isActive;
    }),
  );
};

const needsScheduleAssignmentForItem = (
  item: OrderItemActivityItemDto,
  schedules: ScheduleResponseDto[],
) => {
  const hasScheduleSignal =
    Boolean(item.needsScheduleAssignment) ||
    hasFutureActiveScheduleSlot(schedules);

  return (
    item.isOwnedByMe &&
    !item.scannedAt &&
    !item.scheduleSlot &&
    item.sellable.type === 'access' &&
    hasScheduleSignal
  );
};

const isTransferBlockedByTime = (
  item: OrderItemActivityItemDto,
  schedules: ScheduleResponseDto[],
) => {
  const needsScheduleAssignment = needsScheduleAssignmentForItem(
    item,
    schedules,
  );
  const now = new Date();
  const start =
    toDate(item.scheduleSlot?.startDate) ??
    (needsScheduleAssignment ? null : toDate(item.activity?.startDate)) ??
    null;
  const end =
    toDate(item.scheduleSlot?.endDate) ??
    (needsScheduleAssignment ? null : toDate(item.activity?.endDate)) ??
    (needsScheduleAssignment ? null : toDate(item.activity?.startDate)) ??
    null;

  if (end && end.getTime() < now.getTime()) return true;
  if (!start) return false;

  const msUntilStart = start.getTime() - now.getTime();
  return msUntilStart >= 0 && msUntilStart <= 72 * 60 * 60 * 1000;
};

const canTransferItem = (
  item: OrderItemActivityItemDto,
  schedules: ScheduleResponseDto[],
) => {
  if (!item.isOwnedByMe) return false;
  if (item.isSentByMe) return false;
  if (item.transferable === false) return false;
  if (item.scannedAt) return false;
  if (isTransferBlockedByTime(item, schedules)) return false;
  return true;
};

const getStatusMeta = (item: OrderItemActivityItemDto) => {
  if (item.isSentByMe) return { label: 'Enviado', color: colors.warning[400] };
  if (item.scannedAt) return { label: 'Usado', color: colors.error[400] };
  if (item.isOwnedByMe)
    return { label: 'Disponible', color: colors.success[400] };
  return { label: 'No disponible', color: colors.neutral[400] };
};

const getStartDateValue = (
  item: OrderItemActivityItemDto,
  schedules: ScheduleResponseDto[],
) =>
  item.scheduleSlot?.startDate ??
  (needsScheduleAssignmentForItem(item, schedules)
    ? null
    : item.activity?.startDate) ??
  null;

const getStartDateMs = (
  item: OrderItemActivityItemDto,
  schedules: ScheduleResponseDto[],
) => {
  const start = toDate(getStartDateValue(item, schedules));
  return start ? start.getTime() : Number.POSITIVE_INFINITY;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ActivityItemsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const [qrModalVisible, setQrModalVisible] = React.useState(false);
  const [selectedQrItem, setSelectedQrItem] =
    React.useState<OrderItemActivityItemDto | null>(null);
  const [scheduleModalVisible, setScheduleModalVisible] = React.useState(false);
  const [selectedScheduleItem, setSelectedScheduleItem] =
    React.useState<OrderItemActivityItemDto | null>(null);

  const { items, totals, schedules, isLoading, error, refetch, isRefetching } =
    useMyActivityItems({ activityId: id || '' });
  const { data: activityDetails } = useQuery({
    queryKey: ['activity-items-schedules', id],
    queryFn: () => activityControllerFindActivityById(id!),
    enabled: !!id,
  });
  const availableSchedules = React.useMemo(
    () =>
      schedules.length > 0 ? schedules : (activityDetails?.schedules ?? []),
    [activityDetails?.schedules, schedules],
  );
  const {
    orders: activityOrders,
    isLoading: ordersLoading,
    isRefetching: ordersRefetching,
  } = useActivityOrders({ activityId: id || '' });
  const pendingOrders = React.useMemo(
    () => activityOrders.filter((order) => order.status === 'pending'),
    [activityOrders],
  );

  const sortedItems = React.useMemo(
    () =>
      [...items].sort(
        (a, b) =>
          getStartDateMs(a, availableSchedules) -
          getStartDateMs(b, availableSchedules),
      ),
    [availableSchedules, items],
  );

  const activityTitle = items[0]?.activity?.title || 'Entradas del evento';
  const assignScheduleMutation = useMutation({
    mutationFn: (params: { orderItemId: string; scheduleSlotId: string }) =>
      orderItemControllerAssignSchedule(params.orderItemId, {
        scheduleSlotId: params.scheduleSlotId,
      }),
    onSuccess: async () => {
      showSuccess('Horario asignado con éxito');
      setScheduleModalVisible(false);
      setSelectedScheduleItem(null);
      await refetch();
    },
    onError: (mutationError) => {
      const typedError = mutationError as any;
      showError(
        typedError?.response?.data?.message ||
          typedError?.message ||
          'No pudimos asignar el horario. Intentá de nuevo.',
      );
    },
  });

  const handleOpenTicket = (item: OrderItemActivityItemDto) => {
    if (needsScheduleAssignmentForItem(item, availableSchedules)) {
      setSelectedScheduleItem(item);
      setScheduleModalVisible(true);
      return;
    }
    setSelectedQrItem(item);
    setQrModalVisible(true);
  };

  const handleSelectScheduleSlot = (slot: ScheduleSlotResponseDto) => {
    if (!selectedScheduleItem) {
      return;
    }

    assignScheduleMutation.mutate({
      orderItemId: selectedScheduleItem.id,
      scheduleSlotId: slot.id,
    });
  };

  const qrData = selectedQrItem
    ? JSON.stringify({
        orderId: selectedQrItem.orderId,
        itemId: selectedQrItem.id,
        ticketNumber: 1,
        sellableId: selectedQrItem.sellable.id,
        userId: selectedQrItem.ownerUserId ?? '',
        activityId: selectedQrItem.activityId,
      })
    : '';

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
          <Text variant="body1" color="inverse" style={styles.infoText}>
            Cargando entradas...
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
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <Text variant="h2" color="inverse">
            Error al cargar entradas
          </Text>
          <Text variant="body2" color="secondary" style={styles.infoText}>
            Intenta de nuevo.
          </Text>
        </View>
      </View>
    );
  }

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

      <View style={styles.headerContent}>
        <Text variant="h1" color="inverse" numberOfLines={2}>
          {activityTitle}
        </Text>
        <Text variant="body2" color="secondary" style={styles.metaText}>
          {totals?.totalCount ?? items.length} entradas ·{' '}
          {totals?.ownedCount ?? 0} disponibles · {totals?.sentCount ?? 0}{' '}
          enviadas
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetch()}
          />
        }
      >
        {sortedItems.map((item) => {
          const status = getStatusMeta(item);
          const needsScheduleAssignment = needsScheduleAssignmentForItem(
            item,
            availableSchedules,
          );
          const canTransfer = canTransferItem(item, availableSchedules);
          const startDate = getStartDateValue(item, availableSchedules);

          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardBody}>
                <View style={styles.cardTitleRow}>
                  <Text variant="h2" color="inverse" numberOfLines={1}>
                    {item.sellable.name}
                  </Text>
                  {startDate && (
                    <Text
                      variant="body2"
                      color="inverse"
                      style={styles.cardDate}
                      numberOfLines={1}
                    >
                      {formatTimeDayMonthLong(startDate)}
                    </Text>
                  )}
                </View>
                <Text variant="body1" style={{ color: status.color }}>
                  {status.label}
                </Text>
                {item.isReceived && (
                  <Text variant="body2" color="secondary">
                    {item.receivedFromName
                      ? `Recibido de ${item.receivedFromName}`
                      : 'Recibido'}
                  </Text>
                )}
              </View>

              <View style={styles.actionsRow}>
                {canTransfer && (
                  <Button
                    title="Transferir"
                    variant="transparent"
                    size="small"
                    fullWidth
                    style={styles.actionButton}
                    onPress={() =>
                      router.push({
                        pathname: '/order/transfer/[orderItemId]',
                        params: {
                          orderItemId: item.id,
                          activityId: item.activityId,
                        },
                      })
                    }
                  />
                )}
                {item.isOwnedByMe && (
                  <Button
                    title={needsScheduleAssignment ? 'Elegir fecha' : 'Ver QR'}
                    variant="transparent"
                    size="small"
                    fullWidth
                    style={styles.actionButton}
                    onPress={() => handleOpenTicket(item)}
                  />
                )}
              </View>
            </View>
          );
        })}
        {items.length === 0 && (
          <View style={styles.emptyState}>
            <Text variant="h2" color="inverse">
              No encontramos entradas
            </Text>
            <Text variant="body2" color="secondary">
              Cuando tengas entradas para esta actividad aparecerán acá.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Ver mis órdenes"
          variant="transparent"
          size="large"
          fullWidth
          onPress={() => router.push(`/activity/${id}/orders`)}
        />
        {pendingOrders.length > 0 ? (
          <View style={styles.pendingBadge}>
            <Text
              variant="body2"
              color="warning"
              style={styles.pendingBadgeText}
            >
              {pendingOrders.length === 1
                ? '1 orden pendiente'
                : `${pendingOrders.length} órdenes pendientes`}
            </Text>
          </View>
        ) : ordersLoading || ordersRefetching ? (
          <View style={styles.pendingBadge}>
            <Text
              variant="body2"
              color="warning"
              style={styles.pendingBadgeText}
            >
              Revisando órdenes...
            </Text>
          </View>
        ) : null}
      </View>

      {!!selectedQrItem && (
        <Modal
          visible={qrModalVisible}
          animationType="fade"
          transparent
          statusBarTranslucent
          onRequestClose={() => {
            setQrModalVisible(false);
            setSelectedQrItem(null);
          }}
        >
          <View style={styles.qrModalContainer}>
            <View style={styles.qrModalContent}>
              <View style={styles.qrHeaderNav}>
                <TouchableOpacity
                  onPress={() => {
                    setQrModalVisible(false);
                    setSelectedQrItem(null);
                  }}
                  style={styles.headerButton}
                >
                  <Ionicons name="close" size={24} color={colors.neutral[0]} />
                </TouchableOpacity>
              </View>

              <View style={styles.qrBody}>
                <Text variant="h1" color="inverse" style={styles.qrTitle}>
                  {selectedQrItem.activity?.title || 'Tu Ticket'}
                </Text>
                {selectedQrItem.receivedFromName && (
                  <Text
                    variant="body2"
                    color="secondary"
                    style={styles.qrReceivedText}
                  >
                    Recibido de: {selectedQrItem.receivedFromName}
                  </Text>
                )}
                <QRCodeDisplay
                  data={qrData}
                  size={Math.min(SCREEN_WIDTH * 0.8, 320)}
                  logo={iconImage}
                  showLabel
                  label={selectedQrItem.sellable.name}
                />
              </View>
            </View>
          </View>
        </Modal>
      )}
      <Modal
        visible={scheduleModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (!assignScheduleMutation.isPending) {
            setScheduleModalVisible(false);
            setSelectedScheduleItem(null);
          }
        }}
      >
        <View style={styles.scheduleModalBackdrop}>
          <View
            style={[
              styles.scheduleModalSheet,
              { backgroundColor: theme.colors.neutral[1000] },
            ]}
          >
            <View style={styles.scheduleModalHeader}>
              <View style={styles.scheduleModalTitleBlock}>
                <Text variant="h2" color="inverse">
                  Elegí fecha
                </Text>
                <Text variant="body2" color="secondary">
                  {selectedScheduleItem?.sellable.name ??
                    'Entrada seleccionada'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  if (!assignScheduleMutation.isPending) {
                    setScheduleModalVisible(false);
                    setSelectedScheduleItem(null);
                  }
                }}
                style={styles.scheduleCloseButton}
              >
                <Ionicons name="close" size={24} color={colors.neutral[0]} />
              </TouchableOpacity>
            </View>

            {assignScheduleMutation.isPending ? (
              <View style={styles.scheduleLoadingState}>
                <ActivityIndicator
                  size="large"
                  color={theme.colors.primary[400]}
                />
                <Text variant="body1" color="inverse">
                  Asignando horario...
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.scheduleModalContent}
                showsVerticalScrollIndicator={false}
              >
                <ScheduleSlotSelector
                  schedules={availableSchedules}
                  selectedSlot={null}
                  onSelectSlot={handleSelectScheduleSlot}
                />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
    borderRadius: borderRadius.full,
    backgroundColor: colors.overlay.black.strong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrModalContainer: {
    flex: 1,
    backgroundColor: colors.overlay.black.stronger,
  },
  qrModalContent: {
    flex: 1,
  },
  qrHeaderNav: {
    position: 'absolute',
    top: spacing[14],
    left: spacing[3],
    right: spacing[3],
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  qrBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[5],
  },
  qrTitle: {
    textAlign: 'center',
  },
  qrReceivedText: {
    textAlign: 'center',
  },
  scheduleModalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay.black.stronger,
  },
  scheduleModalSheet: {
    maxHeight: '82%',
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    paddingTop: spacing[5],
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
  },
  scheduleModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  scheduleModalTitleBlock: {
    flex: 1,
    gap: spacing[1],
  },
  scheduleCloseButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.overlay.black.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleModalContent: {
    flexGrow: 0,
  },
  scheduleLoadingState: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[3],
  },
  headerContent: {
    paddingTop: spacing[24],
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
    gap: spacing[2],
  },
  metaText: {
    opacity: 0.8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
    gap: spacing[3],
  },
  card: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius['2xl'],
    borderWidth: 1,
    borderColor: colors.neutral[800],
    overflow: 'hidden',
  },
  cardBody: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    gap: spacing[1],
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  cardDate: {
    flexShrink: 1,
    textAlign: 'right',
  },
  actionsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.neutral[800],
  },
  actionButton: {
    flex: 1,
    borderRadius: 0,
    backgroundColor: colors.neutral[900],
    minWidth: 0,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[8],
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[5],
  },
  infoText: {
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[3],
    paddingBottom: spacing[6],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[900],
    gap: spacing[2],
  },
  pendingBadge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: 0,
    paddingVertical: 0,
    margin: 0,
    marginTop: -spacing[6],
  },
});
