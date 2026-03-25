import React from 'react';
import { View, StyleSheet } from 'react-native';
import { borderRadius, colors, spacing, Text } from '../design-system';
import type { OrderResponseDto } from '@pulse/api-client/react';
import { formatCredits } from '../utils/credits';

export interface OrderSummaryProps {
  order: OrderResponseDto;
}

const getStatusMeta = (status: string) => {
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

export function OrderSummary({ order }: OrderSummaryProps) {
  // Calculate quantities by type
  const itemsSummary = React.useMemo(() => {
    const summary = {
      entrada: 0,
      complementos: 0,
    };

    order.items?.forEach((item) => {
      // TODO categorizawtion should come from the sellable type
      // Assuming the first item is "Entrada" and others are "Complementos"
      // You might need to adjust this logic based on your actual data structure
      if (
        item.sellableName.toLowerCase().includes('entrada') ||
        item.sellableName.toLowerCase().includes('ticket') ||
        item.sellableName.toLowerCase().includes('general')
      ) {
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
        <Text variant="body2" color="muted">
          Subtotal
        </Text>
        <Text variant="body1" color="muted">
          ${order.subtotal.toLocaleString('es-AR')}
        </Text>
      </View>

      {order.creditsUsed > 0 && (
        <View style={styles.lineItem}>
          <Text variant="body2" color="muted">
            Créditos usados
          </Text>
          <Text variant="body1" color="brand">
            -{formatCredits(order.creditsUsed)}
          </Text>
        </View>
      )}

      {itemsSummary.complementos > 0 && (
        <View style={styles.lineItem}>
          <Text variant="body2" color="muted">
            Complementos
          </Text>
          <Text variant="body1" color="muted">
            {itemsSummary.complementos}
          </Text>
        </View>
      )}

      {order.externalTotal > 0 ? (
        <View style={styles.lineItem}>
          <Text variant="body2" color="muted">
            Subtotal a cobrar
          </Text>
          <Text variant="body1" color="muted">
            ${order.externalSubtotal.toLocaleString('es-AR')}
          </Text>
        </View>
      ) : null}

      <View style={styles.lineItem}>
        <Text variant="body2" color="muted">
          Costos de servicio
        </Text>
        <Text variant="body1" color="muted">
          ${order.service.toLocaleString('es-AR')}
        </Text>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Total */}
      <View style={styles.totalRow}>
        <Text variant="h3" color="inverse">
          {order.creditsUsed > 0 && order.externalTotal > 0
            ? 'Pagado ahora'
            : 'Total'}
        </Text>
        <Text variant="h3" color="inverse">
          $
          {(order.creditsUsed > 0 && order.externalTotal > 0
            ? order.externalTotal
            : order.total
          ).toLocaleString('es-AR')}
        </Text>
      </View>

      {/* Purchase Date */}
      <View style={styles.dateRow}>
        <Text variant="body2" color="secondary" style={styles.purchaseDate}>
          {new Date(order.date).toLocaleDateString('es-AR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
        <Text
          variant="body2"
          color={getStatusMeta(order.status).color}
          style={styles.statusText}
        >
          {getStatusMeta(order.status).text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.xl,
    padding: spacing[4],
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[1],
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral[800],
    marginVertical: spacing[1],
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing[3],
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing[3],
  },
  purchaseDate: {
    opacity: 0.7,
    fontSize: 13,
  },
});
