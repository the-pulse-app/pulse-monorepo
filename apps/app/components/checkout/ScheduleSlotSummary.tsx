import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@pulse/api-client/generated/models';
import { Text, spacing, useTheme } from '../../design-system';
import { formatTimeDayMonthLong } from '../../utils';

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
        { borderColor: theme.colors.neutral[800] },
      ]}
    >
      <View style={styles.header}>
        <Text variant="body1" color="inverse" style={styles.title}>
          Horario seleccionado
        </Text>
        {onEdit ? (
          <TouchableOpacity onPress={onEdit} style={styles.editButton}>
            <Ionicons
              name="create-outline"
              size={16}
              color={theme.colors.primary[400]}
            />
            <Text variant="body2" color="brand" style={styles.editText}>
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

      <Text variant="body2" color="inverse" style={styles.rangeText}>
        Desde {formatTimeDayMonthLong(slot.startDate)}
      </Text>
      <Text variant="body2" color="inverse" style={styles.rangeTextInline}>
        Hasta {formatTimeDayMonthLong(slot.endDate)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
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
  rangeText: {
    marginBottom: spacing[1],
    fontWeight: '500',
  },
  rangeTextInline: {
    fontWeight: '500',
  },
});

export default ScheduleSlotSummary;
