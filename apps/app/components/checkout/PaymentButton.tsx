import React, { useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  View,
  Dimensions,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text, theme } from '../../design-system';

interface PaymentButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  total?: number;
  currency?: string;
  subtotal?: number;
  service?: number;
}

export default function PaymentButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  style,
  total,
  currency = '$',
  subtotal,
  service,
}: PaymentButtonProps) {
  const theme = useTheme();
  const [showBreakdown, setShowBreakdown] = useState(false);

  const getButtonStyle = () => {
    const baseStyle = theme.components.button.variants.primary;
    const sizeStyle = theme.components.button.sizes.large;

    return [
      styles.button,
      baseStyle,
      sizeStyle,
      styles.fullWidth,
      disabled && styles.disabled,
      style,
    ];
  };

  const showTotal = total !== undefined && total > 0;
  const hasBreakdown = subtotal !== undefined && total !== undefined;
  const showServiceRow = service !== undefined && service > 0;

  const getButtonTitle = () => {
    if (loading) return 'PROCESANDO...';
    if (showTotal) return `${title} ${currency} ${total}`;
    return title;
  };

  return (
    <>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            getButtonStyle(),
            showTotal && hasBreakdown && styles.buttonWithInfo,
          ]}
          onPress={onPress}
          disabled={disabled || loading}
          activeOpacity={0.7}
        >
          <Text variant="button1" color="primary" style={styles.buttonText}>
            {getButtonTitle()}
          </Text>
        </TouchableOpacity>

        {showTotal && hasBreakdown && (
          <TouchableOpacity
            style={styles.infoButton}
            onPress={() => setShowBreakdown(true)}
          >
            <Ionicons
              name="information-circle-outline"
              size={24}
              color={theme.colors.neutral[600]}
            />
          </TouchableOpacity>
        )}
      </View>

      {hasBreakdown && (
        <Modal
          visible={showBreakdown}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowBreakdown(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                { backgroundColor: theme.colors.neutral[0] },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text variant="h2" color="primary" style={styles.modalTitle}>
                  Desglose del total
                </Text>
                <TouchableOpacity
                  onPress={() => setShowBreakdown(false)}
                  style={styles.closeButton}
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color={theme.colors.neutral[500]}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBreakdown}>
                <View style={styles.detailRow}>
                  <Text
                    variant="body1"
                    color="primary"
                    style={styles.detailLabel}
                  >
                    {showServiceRow ? 'Subtotal' : 'Total (incluye servicio)'}
                  </Text>
                  <Text
                    variant="body1"
                    color="primary"
                    style={styles.detailAmount}
                  >
                    {currency} {subtotal}
                  </Text>
                </View>

                {showServiceRow && (
                  <View style={styles.detailRow}>
                    <Text
                      variant="body1"
                      color="primary"
                      style={styles.detailLabel}
                    >
                      Tarifa de servicio
                    </Text>
                    <Text
                      variant="body1"
                      color="primary"
                      style={styles.detailAmount}
                    >
                      {currency} {service}
                    </Text>
                  </View>
                )}

                {showServiceRow && (
                  <View
                    style={[
                      styles.totalRow,
                      { borderTopColor: theme.colors.neutral[200] },
                    ]}
                  >
                    <Text variant="h2" color="primary" style={styles.totalLabel}>
                      Total
                    </Text>
                    <Text variant="h2" color="primary" style={styles.totalAmount}>
                      {currency} {total}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 120,
  },
  fullWidth: {
    width: '100%',
    minWidth: undefined,
  },
  disabled: {
    opacity: 0.5,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  buttonWithInfo: {
    flex: 1,
  },
  buttonContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '700',
  },
  buttonTextWithTotal: {
    marginBottom: 2,
  },
  totalText: {
    fontWeight: '600',
    fontSize: 14,
    opacity: 0.9,
  },
  infoButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 24,
    paddingBottom: 32,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    marginBottom: 16,
  },
  modalTitle: {
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  modalBreakdown: {
    paddingTop: 8,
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
  totalAmount: {
    fontWeight: '700',
  },
});
