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
            <Text variant="caption" color="inverse" style={styles.dayNumber}>
              {formatDayNumber(startDate)}
            </Text>
            <Text variant="caption" color="inverse" style={styles.month}>
              {formatMonthShort(startDate)}
            </Text>
          </View>
        )}
        <Text variant="h2" color="inverse" style={styles.title} numberOfLines={2}>
          {order.activity?.title}
        </Text>

        <View style={styles.orderInfo}>
          <Text variant="body1" color="secondary">
            Orden #{order.id.slice(-8)}
          </Text>
          <Text variant="body1" color="secondary">
            ${order.total.toFixed(2)}
          </Text>
        </View>

        <View style={styles.statusContainer}>
          <OrderStatusChip status={order.status} variant="small" />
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
    borderRadius: 8,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    alignItems: 'center',
    minWidth: 40,
  },
  dayNumber: {
    fontWeight: 'bold',
    fontSize: 16,
    lineHeight: 18,
  },
  month: {
    fontSize: 11,
    lineHeight: 12,
    opacity: 0.9,
  },
  content: {
    padding: spacing[4],
    position: 'relative',
  },
  title: {
    marginBottom: spacing[3],
    lineHeight: 28,
  },
  orderInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});