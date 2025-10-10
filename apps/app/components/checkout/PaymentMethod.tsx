import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text, spacing } from '../../design-system';

interface PaymentMethodProps {
  onPress?: () => void;
}

export default function PaymentMethod({ onPress }: PaymentMethodProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity style={styles.paymentMethod} onPress={onPress}>
      <Text variant="body1" color="primary">
        Método de pago
      </Text>
      <View style={styles.paymentMethodRight}>
        <View style={[styles.applePayIcon]}>
          {/* TODO MOVE TO SREVER FETCH */}
          <Image
            source={require('/Users/santiagodiaz/coding/pulse/apps/app/assets/mercado.png')}
            style={{ height: 50, width: 110 }}
          />
        </View>
        {/* <Ionicons
          name="chevron-forward"
          size={20}
          color={theme.colors.neutral[400]}
        /> */}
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
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
});
