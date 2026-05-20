import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@pulse/api-client';
import {
  Text,
  spacing,
  useTheme,
  shadows,
  borderRadius,
} from '../../design-system';

interface ScheduleSlotSelectorProps {
  schedules: ScheduleResponseDto[];
  selectedSlot: ScheduleSlotResponseDto | null;
  onSelectSlot: (slot: ScheduleSlotResponseDto) => void;
}

const formatDayHeading = (dateISO: string) => {
  const date = new Date(dateISO);
  const currentYear = new Date().getFullYear();
  const includeYear = date.getFullYear() !== currentYear;
  const formatted = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(includeYear ? { year: 'numeric' } : {}),
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const formatTimeRange = (startISO: string, endISO: string) => {
  const start = new Date(startISO);
  const end = new Date(endISO);
  const startTime = start.toLocaleTimeString('es-ES', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const endTime = end.toLocaleTimeString('es-ES', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${startTime} — ${endTime}`;
};

const formatShortDateTime = (dateISO: string, includeYear = false) => {
  const date = new Date(dateISO);
  const formatted = date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    ...(includeYear ? { year: 'numeric' } : {}),
  });
  const time = date.toLocaleTimeString('es-ES', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${formatted} ${time}`;
};

const getDayKey = (dateISO: string) => {
  const date = new Date(dateISO);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const ScheduleSlotSelector = ({
  schedules,
  selectedSlot,
  onSelectSlot,
}: ScheduleSlotSelectorProps) => {
  const theme = useTheme();

  if (!schedules || schedules.length === 0) {
    return (
      <Text variant="body2" color="muted">
        No hay horarios disponibles para este evento.
      </Text>
    );
  }

  const groupedSlots = schedules
    .flatMap((schedule) =>
      (schedule.slots || []).map((slot) => ({
        slot,
      })),
    )
    .sort((a, b) => a.slot.startDate.localeCompare(b.slot.startDate))
    .reduce(
      (acc, entry) => {
        const dayKey = getDayKey(entry.slot.startDate);
        if (!acc[dayKey]) {
          acc[dayKey] = {
            title: formatDayHeading(entry.slot.startDate),
            items: [],
          };
        }
        acc[dayKey].items.push(entry);
        return acc;
      },
      {} as Record<
        string,
        {
          title: string;
          items: { slot: ScheduleSlotResponseDto }[];
        }
      >,
    );

  const groupedEntries = Object.entries(groupedSlots);
  const hasSelectableSlots = groupedEntries.some(([, group]) =>
    group.items.some(
      ({ slot }) => slot.isActive !== false && slot.availableOccupancy > 0,
    ),
  );

  if (!hasSelectableSlots) {
    return (
      <Text variant="body2" color="muted">
        No hay horarios disponibles para este evento.
      </Text>
    );
  }

  return (
    <View>
      {groupedEntries.map(([dayKey, group]) => (
        <View key={dayKey} style={styles.scheduleBlock}>
          <Text variant="h3" color="inverse" style={styles.dayTitle}>
            {group.title}
          </Text>
          {group.items
            .filter(
              ({ slot }) =>
                slot.isActive !== false && slot.availableOccupancy > 0,
            )
            .map(({ slot }) => {
              const isSelected = selectedSlot?.id === slot.id;
              const isDisabled =
                slot.availableOccupancy <= 0 || slot.isActive === false;
              const startDate = new Date(slot.startDate);
              const endDate = new Date(slot.endDate);
              const isSameDay =
                startDate.getFullYear() === endDate.getFullYear() &&
                startDate.getMonth() === endDate.getMonth() &&
                startDate.getDate() === endDate.getDate();
              const currentYear = new Date().getFullYear();
              const startYear = startDate.getFullYear();
              const endYear = endDate.getFullYear();
              const showYear =
                startYear !== currentYear || endYear !== currentYear;
              const primaryText = isSameDay
                ? formatTimeRange(slot.startDate, slot.endDate)
                : formatShortDateTime(slot.startDate, showYear);

              return (
                <TouchableOpacity
                  key={slot.id}
                  onPress={() => {
                    if (!isDisabled) {
                      onSelectSlot(slot);
                    }
                  }}
                  disabled={isDisabled}
                  style={[
                    styles.slotButton,
                    {
                      backgroundColor: theme.colors.neutral[900],
                      opacity: isDisabled ? 0.5 : 1,
                    },
                    isSelected && styles.slotSelected,
                  ]}
                >
                  <View style={styles.slotInfo}>
                    <Text
                      variant="body1"
                      color="inverse"
                      style={styles.slotPrimaryText}
                    >
                      {primaryText}
                    </Text>
                    {!isSameDay ? (
                      <Text
                        variant="body2"
                        color="muted"
                        style={styles.slotSecondaryText}
                      >
                        Hasta {formatShortDateTime(slot.endDate, showYear)}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.slotMeta}>
                    <Text variant="body2" color="muted">
                      {slot.availableOccupancy > 0
                        ? `${slot.availableOccupancy} cupos`
                        : 'Sin cupos'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  scheduleBlock: {
    marginBottom: spacing[4],
  },
  dayTitle: {
    marginBottom: spacing[1],
    fontWeight: '600',
  },
  scheduleTitle: {
    marginBottom: spacing[2],
  },
  slotButton: {
    width: '100%',
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
    borderRadius: borderRadius['2xl'],
    marginBottom: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.sm,
  },
  slotSelected: {
    ...shadows.base,
  },
  slotInfo: {
    flex: 1,
  },
  slotPrimaryText: {
    marginBottom: spacing[1],
    fontWeight: '600',
  },
  slotSecondaryText: {
    fontWeight: '500',
    marginTop: spacing[1],
  },
  slotMeta: {
    alignItems: 'flex-end',
    marginLeft: spacing[3],
  },
});

export default ScheduleSlotSelector;
