import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { colors, spacing, Text } from '../design-system';
import { QRCodeDisplay } from './QRCodeDisplay';
import Button from './ui/Button';
import { useAuth } from '../contexts/AuthContext';
import type { OrderResponseDto } from '@pulse/api-client/react';
import iconImage from '@/assets/icon.png';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface QRGalleryModalProps {
  visible: boolean;
  onClose: () => void;
  order: OrderResponseDto;
}

export function QRGalleryModal({
  visible,
  onClose,
  order,
}: QRGalleryModalProps) {
  const router = useRouter();
  const { userProfile } = useAuth();
  const [currentTicketIndex, setCurrentTicketIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  // Generate individual tickets from order items
  const tickets = React.useMemo(() => {
    if (!order?.items) return [];

    const ticketList: {
      id: string;
      orderItemId: string;
      qrData: string;
      sellableName: string;
      ticketNumber: number;
      transferable?: boolean | null;
      scannedAt?: Date | null;
      ownerUserId?: string | null;
      receivedFromName?: string | null;
      scheduleStart?: Date | null;
      scheduleEnd?: Date | null;
      activityStart?: Date | null;
      activityEnd?: Date | null;
    }[] = [];

    order.items.forEach((item) => {
      for (let i = 0; i < item.quantity; i++) {
        ticketList.push({
          id: `${item.id}-${i}`,
          orderItemId: item.id,
          qrData: JSON.stringify({
            orderId: order.id,
            itemId: item.id,
            ticketNumber: ticketList.length + 1,
            sellableId: item.sellableId,
            userId: order.userId,
            activityId: order.activityId,
          }),
          sellableName: item.sellableName,
          ticketNumber: ticketList.length + 1,
          transferable:
            typeof item.transferable === 'boolean' ? item.transferable : null,
          scannedAt: item.scannedAt ?? null,
          ownerUserId: item.ownerUserId ?? null,
          receivedFromName: item.receivedFromName ?? null,
          scheduleStart: item.scheduleSlot?.startDate ?? null,
          scheduleEnd: item.scheduleSlot?.endDate ?? null,
          activityStart: order.activity?.startDate ?? null,
          activityEnd: order.activity?.endDate ?? null,
        });
      }
    });

    return ticketList;
  }, [order]);

  const currentTicket = tickets[currentTicketIndex];
  const isSellableTransferable = currentTicket?.transferable !== false;
  const isTicketScanned = Boolean(currentTicket?.scannedAt);
  const currentProfileId = userProfile?.id;
  const isOwnerMismatch =
    Boolean(currentTicket?.ownerUserId) &&
    Boolean(currentProfileId) &&
    currentTicket?.ownerUserId !== currentProfileId;
  const now = new Date();
  const parseDate = (value?: Date | string | null) => {
    if (!value) return null;
    if (value instanceof Date) return value;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };
  const eventStart = parseDate(
    currentTicket?.scheduleStart ?? currentTicket?.activityStart ?? null,
  );
  const eventEnd = parseDate(
    currentTicket?.scheduleEnd ??
      currentTicket?.activityEnd ??
      currentTicket?.activityStart ??
      null,
  );
  const isEventFinished = eventEnd ? eventEnd.getTime() < now.getTime() : false;
  const msUntilEventStart = eventStart ? eventStart.getTime() - now.getTime() : null;
  const isWithin72h =
    msUntilEventStart !== null &&
    msUntilEventStart >= 0 &&
    msUntilEventStart <= 72 * 60 * 60 * 1000;
  const transferHint = isTicketScanned
    ? 'Ya fue escaneado - no se puede transferir'
    : isEventFinished
      ? 'El evento ya finalizó'
      : isWithin72h
        ? 'No se puede transferir 72hs antes'
        : isOwnerMismatch
          ? 'Ya no sos el dueño de este ticket'
          : null;

  const handleTransferPress = () => {
    if (!currentTicket?.orderItemId) {
      Alert.alert('No se puede transferir', 'No encontramos el ticket a transferir.');
      return;
    }

    if (
      isTicketScanned ||
      isEventFinished ||
      isWithin72h ||
      isOwnerMismatch
    ) {
      if (transferHint) {
        Alert.alert('No se puede transferir', transferHint);
      }
      return;
    }

    onClose();
    router.push({
      pathname: '/order/transfer/[orderItemId]',
      params: {
        orderItemId: currentTicket.orderItemId,
        activityId: order.activityId,
      },
    });
  };

  const handlePreviousTicket = () => {
    const newIndex =
      currentTicketIndex > 0 ? currentTicketIndex - 1 : tickets.length - 1;
    setCurrentTicketIndex(newIndex);
    scrollViewRef.current?.scrollTo({
      x: newIndex * SCREEN_WIDTH,
      animated: true,
    });
  };

  const handleNextTicket = () => {
    const newIndex =
      currentTicketIndex < tickets.length - 1 ? currentTicketIndex + 1 : 0;
    setCurrentTicketIndex(newIndex);
    scrollViewRef.current?.scrollTo({
      x: newIndex * SCREEN_WIDTH,
      animated: true,
    });
  };

  const onScrollEnd = (event: any) => {
    const pageIndex = Math.round(
      event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
    );
    setCurrentTicketIndex(pageIndex);
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <BlurView intensity={20} style={styles.blurOverlay}>
          {/* Close Button */}
          <View style={styles.headerNav}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.neutral[0]} />
            </TouchableOpacity>
          </View>

          {/* QR Carousel with Title */}
          <View style={styles.carouselContainer}>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onScrollEnd}
              style={styles.carousel}
              contentContainerStyle={styles.carouselContent}
            >
              {tickets.map((ticket) => (
                <View key={ticket.id} style={styles.qrPage}>
                  {/* Activity Title above QR */}
                  <Text
                    variant="h1"
                    color="inverse"
                    style={styles.activityTitle}
                  >
                    {order?.activity?.title || 'Tu Ticket'}
                  </Text>

                  {ticket.receivedFromName &&
                    currentProfileId &&
                    ticket.ownerUserId === currentProfileId && (
                    <View style={styles.receivedBadge}>
                      <Text variant="body2" style={styles.receivedBadgeText}>
                        Recibido de: {ticket.receivedFromName}
                      </Text>
                    </View>
                  )}

                  <View style={styles.qrContainer}>
                    <QRCodeDisplay
                      data={ticket.qrData}
                      size={Math.min(SCREEN_WIDTH * 0.8, 320)}
                      logo={iconImage}
                      showLabel={true}
                      label={ticket.sellableName}
                    />
                  </View>
                </View>
              ))}
            </ScrollView>

            {/* Navigation Arrows (only show if more than one ticket) */}
            {tickets.length > 1 && (
              <>
                <TouchableOpacity
                  style={[styles.navArrow, styles.navArrowLeft]}
                  onPress={handlePreviousTicket}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="chevron-back"
                    size={28}
                    color={colors.neutral[0]}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.navArrow, styles.navArrowRight]}
                  onPress={handleNextTicket}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={28}
                    color={colors.neutral[0]}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Pagination Dots */}
          {tickets.length > 1 && (
            <View style={styles.pagination}>
              {tickets.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === currentTicketIndex && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>
          )}

          {/* Transfer Button */}
          {isSellableTransferable && (
            <View style={styles.bottomSection}>
              <Button
                title="Transferir"
                onPress={handleTransferPress}
                disabled={!currentTicket}
                variant="primary"
                size="large"
                fullWidth
                style={styles.transferButton}
                textStyle={styles.transferButtonText}
                icon={
                  <Ionicons
                    name="swap-horizontal"
                    size={24}
                    color={colors.neutral[1000]}
                  />
                }
              />
              {transferHint && (
                <Text variant="body2" color="secondary" style={styles.transferHint}>
                  {transferHint}
                </Text>
              )}
            </View>
          )}
        </BlurView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  blurOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerNav: {
    position: 'absolute',
    top: spacing[14],
    left: spacing[3],
    right: spacing[3],
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityTitle: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: spacing[4],
  },
  receivedBadge: {
    alignSelf: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 999,
    backgroundColor: colors.neutral[0],
    marginBottom: spacing[2],
  },
  receivedBadgeText: {
    color: colors.neutral[1000],
    fontWeight: '700',
  },
  carouselContainer: {
    flex: 1,
    marginTop: spacing[20],
  },
  carousel: {
    flex: 1,
  },
  carouselContent: {
    alignItems: 'center',
  },
  qrPage: {
    width: SCREEN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
  },
  qrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrow: {
    position: 'absolute',
    top: '50%',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  navArrowLeft: {
    left: spacing[4],
  },
  navArrowRight: {
    right: spacing[4],
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing[6],
    gap: spacing[2],
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: colors.neutral[0],
  },
  bottomSection: {
    paddingBottom: spacing[10],
    paddingHorizontal: spacing[6],
    alignItems: 'center',
  },
  transferButton: {
    backgroundColor: colors.primary[500],
    borderRadius: 50,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[8],
    width: '100%',
    maxWidth: 300,
  },
  transferButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  transferButtonText: {
    color: colors.neutral[1000],
    fontWeight: '700',
  },
  transferHint: {
    marginTop: spacing[1],
    textAlign: 'center',
  },
});
