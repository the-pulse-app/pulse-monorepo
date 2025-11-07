import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { spacing, colors, Text } from '../../design-system';
import {
  formatDayNumber,
  formatMonthShort,
} from '../../utils/date';
import type { OrderResponseDto } from '@pulse/api-client/react';
import { OrderStatusChip } from '../OrderStatusChip';

interface OrderActivityCardProps {
  order: OrderResponseDto;
  onPress?: () => void;
}

export default function OrderActivityCard({ order, onPress }: OrderActivityCardProps) {
  // Use schedule slot date if available, otherwise fall back to activity start date
  const getDisplayDate = () => {
    // Check if any order item has a schedule slot with a start date
    const scheduleSlotDate = order.items?.find(item => item.scheduleSlot?.startDate)?.scheduleSlot?.startDate;
    if (scheduleSlotDate) {
      return new Date(scheduleSlotDate);
    }

    // Fall back to activity start date
    if (order.activity?.startDate) {
      return new Date(order.activity.startDate);
    }

    return null;
  };

  const startDate = getDisplayDate();

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {/* Content */}
      <View style={styles.content}>
        {/* Date Badge */}
        {startDate && (
          <View style={styles.dateBadge}>
            <Text variant="h2" color="inverse" style={styles.dayNumber}>
              {formatDayNumber(startDate)}
            </Text>
            <Text variant="body2" color="inverse" style={styles.month}>
              {formatMonthShort(startDate)}
            </Text>
          </View>
        )}
        <View style={styles.titleRow}>
          <Text variant="h2" color="inverse" style={styles.title} numberOfLines={2}>
            {order.activity?.title}
          </Text>
          <OrderStatusChip status={order.status} variant="medium" />
        </View>

        <View style={styles.orderInfo}>
          <View style={styles.orderIdAndAmount}>
            <Text variant="h3" color="inverse" style={styles.orderText}>
              Orden #{order.id.slice(-8)}
            </Text>
            <Text variant="h3" color="inverse" style={styles.amountText}>
              ${order.total.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral[1000],
    borderRadius: 16,
    marginBottom: spacing[3],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },
  dateBadge: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 12,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    alignItems: 'center',
    minWidth: 60,
  },
  dayNumber: {
    fontWeight: 'bold',
    lineHeight: 24,
  },
  month: {
    opacity: 0.9,
    marginTop: -2,
  },
  content: {
    padding: spacing[4],
    position: 'relative',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing[3],
    gap: spacing[2],
    marginRight: spacing[16], // Add margin to avoid overlap with date badge
  },
  title: {
    lineHeight: 28,
    flexShrink: 1,
  },
  orderInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  orderIdAndAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  orderText: {
    fontWeight: '600',
  },
  amountText: {
    fontWeight: '700',
  },
});