import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { spacing, colors, Text } from '../../design-system';
import type { OrderResponseDto } from '@pulse/api-client/react';

interface OrderActivityCardProps {
  order: OrderResponseDto;
  onPress?: () => void;
}

export default function OrderActivityCard({ order, onPress }: OrderActivityCardProps) {


  const scheduleSlot = order.items?.find(
    (item) => item.scheduleSlot?.startDate && item.scheduleSlot?.endDate,
  )?.scheduleSlot;
  const activityStart = order.activity?.startDate ?? null;
  const activityEnd = order.activity?.endDate ?? null;

  const formatDateWithOptionalYear = (dateISO: string) => {
    const date = new Date(dateISO);
    const currentYear = new Date().getFullYear();
    const includeYear = date.getFullYear() !== currentYear;
    const dateLabel = date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      ...(includeYear ? { year: 'numeric' } : {}),
    });
    const timeLabel = date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${timeLabel}, ${dateLabel}`;
  };

  const displayStart = scheduleSlot?.startDate ?? activityStart ?? null;
  const displayEnd = scheduleSlot?.endDate ?? activityEnd ?? null;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return { text: 'Pendiente de pago', color: 'warning' as const };
      case 'approved':
        return { text: 'Aprobada', color: 'success' as const };
      case 'rejected':
        return { text: 'Rechazada', color: 'error' as const };
      case 'canceled':
      case 'cancelled':
        return { text: 'Cancelada', color: 'error' as const };
      default:
        return { text: 'En revisión', color: 'secondary' as const };
    }
  };

  const statusMeta = getStatusLabel(order.status);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {/* Content */}
      <View style={styles.content}>
        <View style={styles.titleRow}>
          {displayStart ? (
            <Text variant="body1" color="inverse" style={styles.fromText}>
              Desde {formatDateWithOptionalYear(displayStart)}
            </Text>
          ) : null}
          {displayEnd ? (
            <Text variant="body2" color="muted" style={styles.untilText}>
              Hasta {formatDateWithOptionalYear(displayEnd)}
            </Text>
          ) : null}
          <Text
            variant="body2"
            color={statusMeta.color}
            style={styles.statusText}
          >
            {statusMeta.text}
          </Text>
        </View>

        {/* Order info hidden for now */}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral[900],
    borderRadius: 16,
    overflow: 'hidden',
  },
  content: {
    padding: spacing[4],
    position: 'relative',
  },
  titleRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginBottom: spacing[1],
    gap: spacing[1],
  },
  fromText: {
    fontWeight: '600',
  },
  untilText: {
    opacity: 0.8,
  },
  statusText: {
    fontWeight: '600',
  },

  title: {
    lineHeight: 28,
    flexShrink: 1,
  },
});
