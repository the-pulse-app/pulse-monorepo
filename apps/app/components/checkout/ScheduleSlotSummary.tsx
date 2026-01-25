import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import type {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@pulse/api-client/generated/models';
import { Text, spacing, useTheme, borderRadius, shadows } from '../../design-system';
import { formatTimeDayMonthLong } from '../../utils';

const formatDateWithOptionalYear = (dateISO: string) => {
  const date = new Date(dateISO);
  const currentYear = new Date().getFullYear();
  const includeYear = date.getFullYear() !== currentYear;
  const formatted = date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    ...(includeYear ? { year: 'numeric' } : {}),
  });
  const time = date.toLocaleTimeString('es-ES', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${time}, ${formatted}`;
};

interface ScheduleSlotSummaryProps {
  slot: ScheduleSlotResponseDto;
  schedule?: ScheduleResponseDto | null;
  onEdit?: () => void;
}

const ScheduleSlotSummary = ({
  slot,
  schedule,
  onEdit,
}: ScheduleSlotSummaryProps) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.neutral[900],
        },
      ]}
    >
      <View style={styles.header}>
      <Text variant="body1" color="inverse" style={styles.rangePrimary}>
        Desde {formatDateWithOptionalYear(slot.startDate)}
      </Text>

        {onEdit ? (
          <TouchableOpacity onPress={onEdit} style={styles.editButton}>
              <Text variant="body2" color="muted" style={styles.editText}>
                Cambiar
              </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {schedule?.name ? (
        <Text variant="body2" color="muted" style={styles.scheduleName}>
          {schedule.name}
        </Text>
      ) : null}


      <Text variant="body2" color="muted" style={styles.rangeSecondary}>
        Hasta {formatDateWithOptionalYear(slot.endDate)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius['2xl'],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

  },
  title: {
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editText: {
    marginLeft: spacing[1],
  },
  scheduleName: {
    marginBottom: spacing[1],
  },
  rangePrimary: {
    marginBottom: spacing[1],
    fontWeight: '600',
  },
  rangeSecondary: {
    fontWeight: '500',
  },
});

export default ScheduleSlotSummary;
