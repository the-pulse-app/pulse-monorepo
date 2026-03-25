import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { orderControllerFindOrder } from '@pulse/api-client/react';
import { useTheme, Text, spacing, colors } from '../design-system';
import Button from '../components/ui/Button';
import { formatTimeDayMonthLong } from '../utils';
import { BankTransferDetails } from '../components/BankTransferDetails';
import { formatCredits } from '../utils/credits';

export default function Feedback() {
  const router = useRouter();
  const theme = useTheme();
  const { orderId, paymentMethod } = useLocalSearchParams<{
    orderId: string;
    paymentMethod?: string;
  }>();
  const [isPolling, setIsPolling] = useState(true);
  const isBankTransferFromParams = paymentMethod === 'bank_transfer';

  // Poll for order status until approved
  const {
    data: orderData,
    isLoading,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderControllerFindOrder(orderId!),
    enabled: !!orderId,
    refetchInterval: isBankTransferFromParams
      ? false
      : isPolling
        ? 3000
        : false,
    refetchOnWindowFocus: false,
  });
  const isBankTransfer =
    isBankTransferFromParams || orderData?.paymentMethod === 'bank_transfer';

  // Check if order is approved and stop polling
  useEffect(() => {
    if (
      isBankTransfer ||
      orderData?.status === 'approved' ||
      orderData?.status === 'rejected'
    ) {
      setIsPolling(false);
    }
  }, [isBankTransfer, orderData]);

  // If no order ID, redirect back
  useEffect(() => {
    if (!orderId) {
      router.push('/(tabs)/home');
    }
  }, [orderId]);

  const isOrderApproved =
    orderData?.status === 'approved' || orderData?.status === 'completed';
  const isOrderPending = !isOrderApproved && !error;
  const bankTransferInstructionsMarkdown =
    typeof orderData?.activity?.bankTransferInstructionsMarkdown === 'string'
      ? orderData.activity.bankTransferInstructionsMarkdown
      : null;
  const creditsUsed = orderData?.creditsUsed || 0;
  const externalTotal = orderData?.externalTotal || 0;

  const renderLoadingState = () => (
    <View style={styles.content}>
      <View style={styles.loadingIcon}>
        <ActivityIndicator size="large" color={theme.colors.primary[400]} />
      </View>
      <Text variant="h2" color="inverse" style={styles.loadingTitle}>
        PROCESANDO ORDEN
      </Text>
      <Text variant="body1" color="inverse" style={styles.loadingSubtitle}>
        Estamos confirmando tu pago, esto puede tomar unos momentos...
      </Text>
    </View>
  );

  const renderBankTransferPendingState = () => (
    <View style={styles.content}>
      <View style={styles.loadingIcon}>
        <Ionicons
          name="time-outline"
          size={40}
          color={theme.colors.primary[500]}
        />
      </View>
      <Text variant="h2" color="inverse" style={styles.loadingTitle}>
        ORDEN PENDIENTE
      </Text>
      <Text variant="body1" color="inverse" style={styles.loadingSubtitle}>
        Completa la transferencia y sube el comprobante para que el organizador
        la apruebe.
      </Text>

      {orderData ? (
        <View style={styles.bankTransferCard}>
          <BankTransferDetails
            orderId={orderData.id}
            instructionsMarkdown={bankTransferInstructionsMarkdown}
            hasReceipt={orderData.hasBankTransferReceipt}
            isPending={orderData.status === 'pending'}
            onUploaded={async () => {
              await refetch();
            }}
          />
        </View>
      ) : null}
    </View>
  );

  const renderSuccessState = () => (
    <View style={styles.content}>
      <View style={[styles.successIcon]}>
        <Ionicons name="flash" size={40} color={theme.colors.primary[500]} />
      </View>
      <Text variant="h2" color="inverse" style={styles.successTitle}>
        {creditsUsed > 0 && externalTotal === 0
          ? 'CANJE EXITOSO'
          : 'COMPRA EXITOSA'}
      </Text>
      {(() => {
        const extendedOrder = orderData as unknown as {
          activity?: { title?: string | null };
          items?: Array<{
            scheduleSlot?: { startDate?: string; endDate?: string } | null;
          }>;
        };

        const activityTitle = extendedOrder?.activity?.title;
        const slot = extendedOrder?.items?.find(
          (item) => item.scheduleSlot,
        )?.scheduleSlot;

        return (
          <View style={styles.successContext}>
            <Text
              variant="body1"
              color="inverse"
              style={styles.successSubtitle}
            >
              {activityTitle
                ? `¡Confirmado! Te espera ${activityTitle}`
                : 'Tu próxima aventura te espera'}
            </Text>
            {slot?.startDate && slot?.endDate && (
              <Text variant="body2" color="inverse" style={styles.successSlot}>
                Horario: {formatTimeDayMonthLong(slot.startDate)} ·{' '}
                {formatTimeDayMonthLong(slot.endDate)}
              </Text>
            )}
          </View>
        );
      })()}

      {/* Order Summary */}
      {orderData && (
        <View style={styles.orderSummary}>
          <Text variant="h2" color="inverse" style={styles.summaryTitle}>
            Resumen de tu compra
          </Text>

          {/* Order Items */}
          <View style={styles.itemsContainer}>
            {orderData.items?.map((item, index) => (
              <View key={index} style={styles.orderItem}>
                <View style={styles.itemInfo}>
                  <Text variant="body1" color="inverse" style={styles.itemName}>
                    {item.sellableName || 'Item'}
                  </Text>
                  <Text
                    variant="body2"
                    color="inverse"
                    style={styles.itemQuantity}
                  >
                    Cantidad: {item.quantity}
                  </Text>
                </View>
                <Text variant="body1" color="inverse" style={styles.itemPrice}>
                  ${item.totalPrice?.toFixed(2) || '0.00'}
                </Text>
              </View>
            ))}
          </View>

          {/* Total Section */}
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text variant="body2" color="inverse">
                Subtotal:
              </Text>
              <Text variant="body2" color="inverse">
                ${orderData.subtotal?.toFixed(2) || '0.00'}
              </Text>
            </View>
            {(orderData.creditsUsed || 0) > 0 && (
              <View style={styles.totalRow}>
                <Text variant="body2" color="inverse">
                  Créditos usados:
                </Text>
                <Text variant="body2" color="inverse">
                  -{formatCredits(orderData.creditsUsed || 0)}
                </Text>
              </View>
            )}
            <View style={styles.totalRow}>
              <Text variant="body2" color="inverse">
                Tarifa de servicio:
              </Text>
              <Text variant="body2" color="inverse">
                ${(orderData.service || 0).toFixed(2)}
              </Text>
            </View>
            <View style={[styles.totalRow, styles.finalTotal]}>
              <Text variant="h2" color="inverse">
                {orderData.externalTotal > 0 && orderData.creditsUsed > 0
                  ? 'Pagado ahora:'
                  : 'Total:'}
              </Text>
              <Text variant="h2" color="inverse">
                $
                {(orderData.externalTotal > 0 && orderData.creditsUsed > 0
                  ? orderData.externalTotal || 0
                  : orderData.total || 0
                ).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.content}>
      <View style={styles.errorIcon}>
        <Ionicons name="close-circle" size={40} color="#FF6B6B" />
      </View>
      <Text variant="h2" color="inverse" style={styles.errorTitle}>
        ERROR EN EL PAGO
      </Text>
      <Text variant="body1" color="inverse" style={styles.errorSubtitle}>
        Hubo un problema procesando tu orden. Por favor intenta de nuevo.
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.colors.overlay.black.solid },
      ]}
    >
      {/* Close button */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => {
          router.replace('/(tabs)/home');
        }}
      >
        <Ionicons name="close" size={24} color={theme.colors.neutral[0]} />
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Main content based on order status */}
        {isBankTransfer && orderData
          ? renderBankTransferPendingState()
          : isLoading || isPending || isOrderPending
            ? renderLoadingState()
            : error
              ? renderErrorState()
              : renderSuccessState()}
      </ScrollView>

      {/* Bottom actions */}
      <View style={styles.actions}>
        <Button
          title="Ir a mis aventuras"
          onPress={() => {
            router.replace('/(tabs)/activities');
          }}
          variant="primary"
          size="medium"
          fullWidth={true}
          style={styles.primaryButton}
        />

        {error && (
          <Button
            title="Reintentar"
            onPress={() => refetch()}
            variant="ghost"
            size="medium"
            fullWidth={true}
            style={styles.primaryButton}
          />
        )}
        {!error && (
          <Button
            title="Ir a pantalla principal"
            onPress={() => {
              router.replace('/(tabs)/home');
            }}
            variant="ghost"
            size="medium"
            fullWidth={true}
            style={styles.primaryButton}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    padding: 8,
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
    paddingBottom: 40,
  },
  // Loading State
  loadingIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  loadingTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  loadingSubtitle: {
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 20,
    marginBottom: 32,
  },
  // Success State
  successIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  successSubtitle: {
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 20,
  },
  successContext: {
    alignItems: 'center',
    marginBottom: spacing[4],
    paddingHorizontal: spacing[4],
  },
  bankTransferCard: {
    width: '100%',
    marginTop: spacing[4],
  },
  successSlot: {
    marginTop: spacing[1],
    textAlign: 'center',
  },
  // Error State
  errorIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  errorSubtitle: {
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 20,
    marginBottom: 32,
  },
  // Order Summary
  orderSummary: {
    width: '100%',
    backgroundColor: colors.overlay.white.subtle,
    borderRadius: 16,
    padding: spacing[5],
    marginTop: spacing[2],
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  itemsContainer: {
    marginBottom: spacing[4],
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.overlay.white.soft,
  },
  itemInfo: {
    flex: 1,
    marginRight: spacing[3],
  },
  itemName: {
    fontWeight: '600',
    marginBottom: 4,
  },
  itemQuantity: {
    opacity: 0.8,
    fontSize: 12,
  },
  itemPrice: {
    fontWeight: '600',
  },
  totalsContainer: {
    // borderTopWidth: 1,
    // borderTopColor: 'rgba(255, 255, 255, 0.2)',
    // paddingTop: spacing[1],
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[2],
  },
  finalTotal: {
    borderTopWidth: 1,
    borderTopColor: colors.overlay.white.strong,
    marginTop: spacing[2],
    paddingTop: spacing[3],
  },
  actions: {
    paddingHorizontal: 40,
    paddingBottom: 10,
  },
  primaryButton: {
    marginBottom: spacing[3],
  },
});
