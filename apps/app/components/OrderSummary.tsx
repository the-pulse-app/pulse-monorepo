import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing, Text } from '../design-system';
import type { OrderResponseDto } from '@pulse/api-client/react';

export interface OrderSummaryProps {
  order: OrderResponseDto;
}

export function OrderSummary({ order }: OrderSummaryProps) {
  // Calculate quantities by type
  const itemsSummary = React.useMemo(() => {
    const summary = {
      entrada: 0,
      complementos: 0,
    };

    order.items?.forEach((item) => {
      // Assuming the first item is "Entrada" and others are "Complementos"
      // You might need to adjust this logic based on your actual data structure
      if (item.sellableName.toLowerCase().includes('entrada') ||
          item.sellableName.toLowerCase().includes('ticket') ||
          item.sellableName.toLowerCase().includes('general')) {
        summary.entrada += item.quantity;
      } else {
        summary.complementos += item.quantity;
      }
    });

    return summary;
  }, [order.items]);

  return (
    <View style={styles.container}>
      {/* Line Items */}
      <View style={styles.lineItem}>
        <Text variant="body1" color="inverse">
          Entrada
        </Text>
        <Text variant="body1" color="inverse">
          {order.subtotal.toLocaleString('es-AR')}
        </Text>
      </View>

      {itemsSummary.complementos > 0 && (
        <View style={styles.lineItem}>
          <Text variant="body1" color="inverse">
            Complementos
          </Text>
          <Text variant="body1" color="inverse">
            {itemsSummary.complementos}
          </Text>
        </View>
      )}

      <View style={styles.lineItem}>
        <Text variant="body1" color="inverse">
          Costos de servicio
        </Text>
        <Text variant="body1" color="inverse">
          {order.service.toLocaleString('es-AR')}
        </Text>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Total */}
      <View style={styles.totalRow}>
        <Text variant="h3" color="inverse" style={styles.totalLabel}>
          Total
        </Text>
        <Text variant="h3" color="inverse" style={styles.totalAmount}>
          ${order.total.toLocaleString('es-AR')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral[1000],
    borderRadius: 16,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[2],
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral[800],
    marginVertical: spacing[2],
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing[2],
  },
  totalLabel: {
    fontWeight: '700',
  },
  totalAmount: {
    fontWeight: '700',
  },
});
