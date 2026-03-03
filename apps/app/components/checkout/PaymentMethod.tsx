import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text, spacing, colors, borderRadius } from '../../design-system';
import { CreateOrderRequestDtoPaymentMethod } from '@pulse/api-client';

interface PaymentMethodProps {
  value: CreateOrderRequestDtoPaymentMethod;
  onChange: (value: CreateOrderRequestDtoPaymentMethod) => void;
  bankTransferEnabled: boolean;
  isLoading?: boolean;
}

export default function PaymentMethod({
  value,
  onChange,
  bankTransferEnabled,
  isLoading = false,
}: PaymentMethodProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  const options: {
    value: CreateOrderRequestDtoPaymentMethod;
    label: string;
    description: string;
  }[] = [
    {
      value: CreateOrderRequestDtoPaymentMethod.mercadopago,
      label: 'MercadoPago',
      description: 'Checkout online inmediato',
    },
    ...(bankTransferEnabled
      ? [
          {
            value: CreateOrderRequestDtoPaymentMethod.bank_transfer,
            label: 'Transferencia bancaria',
            description: 'Recibes instrucciones y subes comprobante',
          },
        ]
      : []),
  ];

  return (
    <>
      <TouchableOpacity style={styles.paymentMethod} onPress={() => setOpen(true)}>
        <Text variant="body1" color="primary">
          Método de pago
        </Text>
        <View style={styles.paymentMethodRight}>
          {value === CreateOrderRequestDtoPaymentMethod.mercadopago ? (
            <View style={styles.mercadoPagoIcon}>
              <Image
                source={require('../../assets/mercado.png')}
                style={{ height: 42, width: 92 }}
              />
            </View>
          ) : (
            <View style={styles.bankTransferBadge}>
              <Text variant="caption" color="inverse" style={styles.badgeText}>
                Transferencia bancaria
              </Text>
            </View>
          )}
          {isLoading ? (
            <ActivityIndicator
              size="small"
              color={theme.colors.neutral[500]}
              style={styles.loadingIndicator}
            />
          ) : null}
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.neutral[400]}
          />
        </View>
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet}>
            <Text variant="h3" color="primary" style={styles.title}>
              Elegí cómo pagar
            </Text>
            <View style={styles.optionList}>
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.option,
                      isSelected && styles.optionSelected,
                    ]}
                    onPress={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    <View style={styles.optionContent}>
                      <Text variant="body1" color="primary">
                        {option.label}
                      </Text>
                      <Text variant="body2" color="muted">
                        {option.description}
                      </Text>
                    </View>
                    {isSelected ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={theme.colors.primary[500]}
                      />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  paymentMethod: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  paymentMethodRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  mercadoPagoIcon: {
    borderRadius: 6,
  },
  bankTransferBadge: {
    backgroundColor: colors.neutral[1000],
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
  badgeText: {
    fontWeight: '700',
  },
  loadingIndicator: {
    marginLeft: spacing[1],
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    backgroundColor: colors.neutral[0],
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing[5],
    gap: spacing[4],
  },
  title: {
    textAlign: 'center',
  },
  optionList: {
    gap: spacing[3],
  },
  option: {
    borderWidth: 1,
    borderColor: colors.neutral[300],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.neutral[0],
  },
  optionSelected: {
    borderColor: colors.primary[500],
    backgroundColor: colors.neutral[0],
  },
  optionContent: {
    flex: 1,
    gap: spacing[1],
  },
});
