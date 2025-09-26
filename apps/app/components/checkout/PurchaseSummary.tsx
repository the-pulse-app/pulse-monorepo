import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme, Text } from '../../design-system';

interface PurchaseSummaryProps {
  quantity: number;
  price: number;
  currency: string;
  sellableName?: string;
  sellableDescription?: string;
}

export default function PurchaseSummary({
  quantity,
  price,
  currency,
  sellableName,
  sellableDescription,
}: PurchaseSummaryProps) {
  const theme = useTheme();

  return (
    <View style={styles.summarySection}>
      <Text variant="h2" color="inverse" style={styles.sectionTitle}>
        Resumen de compra
      </Text>

      <View
        style={[
          styles.summaryItem,
          { borderBottomColor: theme.colors.neutral[700] },
        ]}
      >
        <View
          style={[
            styles.ticketIcon,
            { backgroundColor: theme.colors.neutral[800] },
          ]}
        >
          <Text variant="h2" color="primary" style={styles.ticketNumber}>
            {quantity}
          </Text>
        </View>
        <View style={styles.summaryDetails}>
          <Text variant="body1" color="inverse" style={styles.ticketLabel}>
            {sellableName || 'Entrada'}
          </Text>
          {sellableDescription && (
            <Text
              variant="body2"
              color="inverse"
              style={styles.ticketDescription}
            >
              {sellableDescription}
            </Text>
          )}
        </View>
        <Text variant="h2" color="brand" style={styles.itemPrice}>
          {currency} {price}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summarySection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    marginBottom: 16,
    fontSize: 18,
    fontWeight: '600',
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  ticketIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  ticketNumber: {
    fontWeight: '700',
  },
  summaryDetails: {
    flex: 1,
  },
  ticketLabel: {
    opacity: 0.9,
  },
  ticketDescription: {
    opacity: 0.7,
    fontSize: 12,
    marginTop: 2,
  },
  itemPrice: {
    fontWeight: '700',
  },
});
