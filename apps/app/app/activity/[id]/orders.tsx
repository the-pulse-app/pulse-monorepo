import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { borderRadius, colors, spacing, Text, useTheme } from '../../../design-system';
import { useActivityOrders } from '../../../hooks/useActivityOrders';

const formatCurrency = (value: number) =>
  `$${Number(value || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
};

export default function ActivityOrdersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();

  const { orders, isLoading, error } = useActivityOrders({ activityId: id || '' });
  const [openOrderId, setOpenOrderId] = useState<string | null>(null);

  const sortedOrders = useMemo(() => {
    return [...orders].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [orders]);

  const headerTitle =
    sortedOrders[0]?.activity?.title?.toUpperCase() ?? 'MIS ÓRDENES';

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.colors.primary[400]} />
          <Text variant="body1" color="inverse" style={styles.infoText}>
            Cargando órdenes...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <Text variant="h2" color="inverse">
            Error al cargar órdenes
          </Text>
          <Text variant="body2" color="secondary" style={styles.infoText}>
            Intenta nuevamente en unos minutos.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerNav}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      <View style={styles.headerContent}>
        <Text variant="h1" color="inverse">
          {headerTitle}
        </Text>
        <Text variant="body2" color="secondary">
          Detalles de la compra
        </Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {sortedOrders.map((order) => {
          const isOpen = openOrderId === order.id;
          const productsCount = order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0;

          return (
            <View key={order.id} style={styles.orderCard}>
              <TouchableOpacity
                style={styles.orderHeader}
                onPress={() => setOpenOrderId(isOpen ? null : order.id)}
              >
                <View style={styles.orderHeaderText}>
                  <Text variant="h2" color="inverse" numberOfLines={1}>
                    {order.activity?.title?.toUpperCase() || 'Orden'}
                  </Text>
                  <Text variant="body2" color="secondary">
                    {`${formatDate(order.date)} · ${productsCount} productos · ${formatCurrency(order.total)}`}
                  </Text>
                </View>
                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={22}
                  color={colors.neutral[200]}
                />
              </TouchableOpacity>

              {isOpen && (
                <View style={styles.orderBody}>
                  {(order.items ?? []).map((item) => (
                    <View key={item.id} style={styles.itemBlock}>
                      <Text variant="h2" color="inverse">
                        {item.sellableName.toUpperCase()}
                      </Text>
                      <View style={styles.row}>
                        <Text variant="body2" color="secondary">
                          Precio
                        </Text>
                        <Text variant="body2" color="inverse">
                          {formatCurrency(item.unitPrice)}
                        </Text>
                      </View>
                      <View style={styles.row}>
                        <Text variant="body2" color="secondary">
                          Cantidad
                        </Text>
                        <Text variant="body2" color="inverse">
                          {item.quantity}
                        </Text>
                      </View>
                    </View>
                  ))}

                  <View style={styles.divider} />

                  <View style={styles.row}>
                    <Text variant="body2" color="secondary">
                      Fecha
                    </Text>
                    <Text variant="body2" color="inverse">
                      {formatDate(order.date)}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text variant="body2" color="secondary">
                      Forma de pago
                    </Text>
                    <Text variant="body2" color="inverse">
                      {order.paymentAccountType || '-'}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text variant="body2" color="secondary">
                      Subtotal
                    </Text>
                    <Text variant="body2" color="inverse">
                      {formatCurrency(order.subtotal)}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Text variant="body2" color="secondary">
                      Servicio
                    </Text>
                    <Text variant="body2" color="inverse">
                      {formatCurrency(order.service)}
                    </Text>
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.row}>
                    <Text variant="h2" color="inverse">
                      Total
                    </Text>
                    <Text variant="h2" color="inverse">
                      {formatCurrency(order.total)}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        {sortedOrders.length === 0 && (
          <View style={styles.emptyState}>
            <Text variant="h2" color="inverse">
              No tenés órdenes para este evento
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  headerNav: {
    position: 'absolute',
    top: spacing[14],
    left: spacing[3],
    right: spacing[3],
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.overlay.black.strong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    paddingTop: spacing[24],
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
    gap: spacing[1],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
    gap: spacing[3],
  },
  orderCard: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius['3xl'],
    borderWidth: 1,
    borderColor: colors.neutral[800],
    overflow: 'hidden',
  },
  orderHeader: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  orderHeaderText: {
    flex: 1,
    gap: spacing[1],
  },
  orderBody: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral[800],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    gap: spacing[3],
  },
  itemBlock: {
    gap: spacing[1],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral[800],
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[5],
  },
  infoText: {
    textAlign: 'center',
  },
  emptyState: {
    paddingVertical: spacing[8],
    alignItems: 'center',
  },
});
