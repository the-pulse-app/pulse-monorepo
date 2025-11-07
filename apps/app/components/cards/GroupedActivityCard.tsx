import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { spacing, colors, Text } from '../../design-system';
import { formatDayNumber, formatMonthShort } from '../../utils/date';
import type { GroupedActivity } from '../../hooks/useMyActivities';

interface GroupedActivityCardProps {
  activity: GroupedActivity;
  onPress?: () => void;
}

export default function GroupedActivityCard({
  activity,
  onPress,
}: GroupedActivityCardProps) {
  const startDate = activity.startDate ? new Date(activity.startDate) : null;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {/* Banner Image */}
      <View style={styles.imageContainer}>
        {activity.activityBanner ? (
          <Image
            source={{ uri: activity.activityBanner }}
            style={styles.image}
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Text variant="body2" color="secondary">
              Sin imagen
            </Text>
          </View>
        )}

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
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text
          variant="h3"
          color="inverse"
          style={styles.title}
          numberOfLines={2}
        >
          {activity.activityTitle}
        </Text>

        <View style={styles.infoRow}>
          <Text variant="body2" color="secondary">
            {activity.orderCount}{' '}
            {activity.orderCount === 1 ? 'orden' : 'órdenes'}
          </Text>
          <Text variant="body2" color="secondary">
            ${activity.totalAmount.toFixed(2)}
          </Text>
        </View>

        {/* Show status of orders */}
        <View style={styles.statusContainer}>
          {activity?.orders?.every((o) => o.orderStatus === 'paid') ? (
            <View style={[styles.statusBadge, styles.statusPaid]}>
              <Text variant="caption" style={styles.statusTextPaid}>
                Todas pagadas
              </Text>
            </View>
          ) : activity?.orders?.some((o) => o.orderStatus === 'paid') ? (
            <View style={[styles.statusBadge, styles.statusMixed]}>
              <Text variant="caption" style={styles.statusTextMixed}>
                Parcialmente pagado
              </Text>
            </View>
          ) : (
            <View style={[styles.statusBadge, styles.statusPending]}>
              <Text variant="caption" style={styles.statusTextPending}>
                Pendiente
              </Text>
            </View>
          )}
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
  imageContainer: {
    position: 'relative',
    height: 180,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.neutral[900],
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateBadge: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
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
    padding: spacing[3],
  },
  title: {
    marginBottom: spacing[2],
    lineHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: spacing[2],
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPaid: {
    backgroundColor: colors.success[900],
  },
  statusPending: {
    backgroundColor: colors.warning[900],
  },
  statusMixed: {
    backgroundColor: colors.neutral[700],
  },
  statusTextPaid: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.success[400],
  },
  statusTextPending: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.warning[400],
  },
  statusTextMixed: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.neutral[300],
  },
});
