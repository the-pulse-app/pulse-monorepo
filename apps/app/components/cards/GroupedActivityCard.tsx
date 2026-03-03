import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { spacing, colors, Text } from '../../design-system';
import { formatDayNumber, formatMonthShort } from '../../utils/date';
import type { GroupedActivity } from '../../hooks/useMyActivities';
import { BankTransferDetails } from '../BankTransferDetails';

interface GroupedActivityCardProps {
  activity: GroupedActivity;
  onPress?: () => void;
  onReceiptUploaded?: () => Promise<void> | void;
}

export default function GroupedActivityCard({
  activity,
  onPress,
  onReceiptUploaded,
}: GroupedActivityCardProps) {
  const startDate = activity.startDate ? new Date(activity.startDate) : null;
  const isPending = activity.orderStatus === 'pending';
  const isPendingBankTransfer =
    isPending && activity.paymentMethod === 'bank_transfer' && activity.orderId;

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
        <Image
          source={{
            uri:
              activity.activityBanner ||
              'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=400&fit=crop',
          }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.overlay}>
          {startDate && (
            <View style={styles.dateBadge}>
              <Text variant="h1" color="inverse" style={styles.dateDay}>
                {formatDayNumber(startDate)}
              </Text>
              <Text variant="h2" color="muted" style={styles.dateMonth}>
                {formatMonthShort(startDate)}
              </Text>
            </View>
          )}

          <View style={styles.info}>
            <Text variant="h2" color="inverse" numberOfLines={2}>
              {activity.activityTitle?.toUpperCase()}
            </Text>
            {activity.locationName && (
              <Text variant="body2" color="muted" style={styles.location}>
                {activity.locationName}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>

      {isPendingBankTransfer ? (
        <View style={styles.pendingSection}>
          <BankTransferDetails
            orderId={activity.orderId!}
            instructionsMarkdown={activity.bankTransferInstructionsMarkdown}
            hasReceipt={Boolean(activity.hasBankTransferReceipt)}
            isPending={true}
            onUploaded={onReceiptUploaded}
          />
        </View>
      ) : isPending ? (
        <View style={styles.pendingSection}>
          <View style={styles.pendingCard}>
            <Text variant="h3" color="inverse">
              Pago pendiente
            </Text>
            <Text variant="body2" color="muted" style={styles.pendingText}>
              Estamos esperando la confirmación de MercadoPago.
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.neutral[950],
  },
  image: {
    width: '100%',
    height: 200,
  },
  overlay: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.overlay.black.stronger,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[2],
  },
  dateBadge: {
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
  },
  dateDay: {},
  dateMonth: {
    opacity: 0.8,
    marginTop: -spacing[2],
  },
  info: {
    flex: 1,
    marginLeft: spacing[2],
    marginTop: spacing[1],
  },
  location: {
    fontWeight: '600',
  },
  pendingSection: {
    padding: spacing[3],
  },
  pendingCard: {
    backgroundColor: colors.neutral[900],
    borderRadius: 16,
    padding: spacing[4],
    gap: spacing[2],
  },
  pendingText: {
    lineHeight: 20,
  },
});
