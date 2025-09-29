import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text, spacing } from '../../design-system';

interface TotalSectionProps {
  subtotal: number;
  service: number;
  total: number;
  currency: string;
  onInfoPress?: () => void;
}

export default function TotalSection({
  subtotal,
  service,
  total,
  currency,
  onInfoPress,
}: TotalSectionProps) {
  const theme = useTheme();

  return (
    <View style={styles.totalSection}>
      {/* Subtotal Row */}
      <View style={styles.detailRow}>
        <Text variant="body1" color="primary" style={styles.detailLabel}>
          Subtotal
        </Text>
        <Text variant="body1" color="primary" style={styles.detailAmount}>
          {currency} {subtotal}
        </Text>
      </View>

      {/* Service Fee Row */}
      <View style={styles.detailRow}>
        <Text variant="body1" color="primary" style={styles.detailLabel}>
          Tarifa de servicio
        </Text>
        <Text variant="body1" color="primary" style={styles.detailAmount}>
          {currency} {service}
        </Text>
      </View>

      {/* Total Row */}
      <View
        style={[styles.totalRow, { borderTopColor: theme.colors.neutral[200] }]}
      >
        <Text variant="h2" color="primary" style={styles.totalLabel}>
          Total
        </Text>
        <View style={styles.totalRight}>
          <Text variant="h2" color="primary" style={styles.totalAmount}>
            {currency} {total}
          </Text>
          <TouchableOpacity style={styles.infoButton} onPress={onInfoPress}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={theme.colors.neutral[400]}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  totalSection: {
    marginBottom: spacing[2],
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontWeight: '400',
  },
  detailAmount: {
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    marginTop: 8,
  },
  totalLabel: {
    fontWeight: '600',
  },
  totalRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalAmount: {
    fontWeight: '700',
    marginRight: 8,
  },
  infoButton: {
    padding: 4,
  },
});
