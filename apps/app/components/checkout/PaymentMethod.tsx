import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text, spacing } from '../../design-system';

interface PaymentMethodProps {
  onPress?: () => void;
}

export default function PaymentMethod({ onPress }: PaymentMethodProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity style={styles.paymentMethod} onPress={onPress}>
      <Text variant="body1" color="primary" style={styles.paymentLabel}>
        Método de pago
      </Text>
      <View style={styles.paymentMethodRight}>
        <View
          style={[
            styles.applePayIcon,
            { backgroundColor: theme.colors.neutral[900] },
          ]}
        >
          <Text style={[{ color: theme.colors.neutral[0] }]}>Pay</Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={20}
          color={theme.colors.neutral[400]}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  paymentMethod: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[4],
    marginBottom: spacing[2],
  },
  paymentMethodRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  applePayIcon: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
});
