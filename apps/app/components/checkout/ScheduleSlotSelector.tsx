import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import {
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@pulse/api-client';
import { Text, spacing, useTheme } from '../../design-system';
import { formatTimeDayMonthLong } from '../../utils';

interface ScheduleSlotSelectorProps {
  schedules: ScheduleResponseDto[];
  selectedSlot: ScheduleSlotResponseDto | null;
  onSelectSlot: (slot: ScheduleSlotResponseDto) => void;
}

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

  return (
    <View>
      {schedules.map((schedule) => {
        const slots = schedule.slots || [];
        if (slots.length === 0) {
          return null;
        }

        return (
          <View key={schedule.id} style={styles.scheduleBlock}>
            {schedule.name ? (
              <Text
                variant="label-large"
                color="inverse"
                style={styles.scheduleTitle}
              >
                {schedule.name}
              </Text>
            ) : null}

            {slots.map((slot) => {
              const isSelected = selectedSlot?.id === slot.id;
              const isDisabled =
                slot.availableOccupancy <= 0 || slot.isActive === false;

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
                      borderColor: isSelected
                        ? theme.colors.primary[400]
                        : theme.colors.neutral[700],
                      backgroundColor: isSelected
                        ? theme.colors.neutral[900]
                        : theme.colors.neutral[1000],
                      opacity: isDisabled ? 0.5 : 1,
                    },
                  ]}
                >
                  <View>
                    <Text
                      variant="body2"
                      color="inverse"
                      style={styles.slotPrimaryText}
                    >
                      Desde {formatTimeDayMonthLong(slot.startDate)}
                    </Text>
                    <Text
                      variant="body2"
                      color="inverse"
                      style={styles.slotSecondaryText}
                    >
                      Hasta {formatTimeDayMonthLong(slot.endDate)}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  scheduleBlock: {
    marginBottom: spacing[4],
  },
  scheduleTitle: {
    marginBottom: spacing[2],
    fontWeight: '600',
  },
  slotButton: {
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: spacing[3],
  },
  slotPrimaryText: {
    marginBottom: spacing[1],
  },
  slotSecondaryText: {
    fontWeight: '500',
  },
});

export default ScheduleSlotSelector;
