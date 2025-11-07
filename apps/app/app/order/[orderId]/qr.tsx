import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import {
  orderControllerFindOrder,
  getOrderControllerFindOrderQueryOptions,
} from '@pulse/api-client/react';
import { colors, spacing, Text, useTheme } from '../../../design-system';
import { QRCodeDisplay } from '../../../components/QRCodeDisplay';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function QRView() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const theme = useTheme();
  const [currentTicketIndex, setCurrentTicketIndex] = useState(0);

  const { data: order, isLoading, error } = useQuery({
    ...getOrderControllerFindOrderQueryOptions(orderId || ''),
  });

  // Generate individual tickets from order items
  const tickets = React.useMemo(() => {
    if (!order?.items) return [];

    const ticketList: Array<{
      id: string;
      qrData: string;
      sellableName: string;
      ticketNumber: number;
    }> = [];

    order.items.forEach((item) => {
      for (let i = 0; i < item.quantity; i++) {
        ticketList.push({
          id: `${item.id}-${i}`,
          qrData: JSON.stringify({
            orderId: order.id,
            itemId: item.id,
            ticketNumber: ticketList.length + 1,
            sellableId: item.sellableId,
            userId: order.userId,
            activityId: order.activityId,
          }),
          sellableName: item.sellableName,
          ticketNumber: ticketList.length + 1,
        });
      }
    });

    return ticketList;
  }, [order]);

  const handlePreviousTicket = () => {
    setCurrentTicketIndex((prev) => (prev > 0 ? prev - 1 : tickets.length - 1));
  };

  const handleNextTicket = () => {
    setCurrentTicketIndex((prev) => (prev < tickets.length - 1 ? prev + 1 : 0));
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.colors.primary[400]} />
          <Text variant="body1" color="inverse" style={styles.loadingText}>
            Cargando tickets...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !order || tickets.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.headerNav}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <View style={styles.errorContainer}>
            <Text variant="h2" color="inverse" style={styles.errorTitle}>
              Error al cargar QR
            </Text>
            <Text variant="body1" color="inverse" style={styles.errorText}>
              No se pudieron cargar los códigos QR.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const currentTicket = tickets[currentTicketIndex];

  return (
    <View style={styles.container}>
      <View style={styles.headerNav}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text variant="h2" color="inverse" style={styles.activityTitle}>
            {order.activity?.title || 'Tu Ticket'}
          </Text>
          {order.activity?.startDate && (
            <Text variant="body1" color="secondary" style={styles.activityDate}>
              {new Date(order.activity.startDate).toLocaleDateString('es-AR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          )}
        </View>

        {/* QR Code Display */}
        <View style={styles.qrSection}>
          <View style={styles.qrWrapper}>
            <QRCodeDisplay
              data={currentTicket.qrData}
              size={Math.min(SCREEN_WIDTH * 0.7, 300)}
              showLabel={false}
            />
          </View>

          {/* Ticket Info */}
          <View style={styles.ticketInfo}>
            <Text variant="h3" color="inverse" style={styles.ticketName}>
              {currentTicket.sellableName}
            </Text>
            <Text variant="body2" color="secondary" style={styles.ticketNumber}>
              Ticket #{currentTicket.ticketNumber}
            </Text>
          </View>

          {/* Ticket Counter */}
          {tickets.length > 1 && (
            <View style={styles.counterContainer}>
              <TouchableOpacity
                style={styles.navButton}
                onPress={handlePreviousTicket}
                activeOpacity={0.7}
              >
                <Text variant="body1" color="inverse" style={styles.navButtonText}>
                  ←
                </Text>
              </TouchableOpacity>

              <View style={styles.counterText}>
                <Text variant="body1" color="inverse">
                  {currentTicketIndex + 1} de {tickets.length}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.navButton}
                onPress={handleNextTicket}
                activeOpacity={0.7}
              >
                <Text variant="body1" color="inverse" style={styles.navButtonText}>
                  →
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Dots Indicator */}
          {tickets.length > 1 && (
            <View style={styles.dotsContainer}>
              {tickets.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentTicketIndex && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Order ID */}
        <View style={styles.footer}>
          <Text variant="body2" color="secondary" style={styles.orderId}>
            Orden: {orderId?.slice(-8).toUpperCase()}
          </Text>
          <Text variant="body2" color="secondary" style={styles.instruction}>
            Presenta este código QR en la entrada del evento
          </Text>
          </View>
        </View>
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
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingTop: spacing[20],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[6],
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  activityTitle: {
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  activityDate: {
    textAlign: 'center',
    opacity: 0.8,
  },
  qrSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  qrWrapper: {
    marginBottom: spacing[6],
  },
  ticketInfo: {
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  ticketName: {
    textAlign: 'center',
    marginBottom: spacing[1],
  },
  ticketNumber: {
    textAlign: 'center',
    opacity: 0.7,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[3],
    gap: spacing[4],
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.neutral[900],
    borderWidth: 1,
    borderColor: colors.neutral[800],
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonText: {
    fontSize: 20,
    fontWeight: '600',
  },
  counterText: {
    minWidth: 80,
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: spacing[2],
    marginTop: spacing[2],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.neutral[700],
  },
  dotActive: {
    backgroundColor: colors.primary[400],
    width: 24,
  },
  footer: {
    alignItems: 'center',
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[800],
  },
  orderId: {
    marginBottom: spacing[2],
    opacity: 0.7,
  },
  instruction: {
    textAlign: 'center',
    opacity: 0.6,
    fontSize: 13,
  },
  loadingText: {
    marginTop: spacing[3],
    textAlign: 'center',
  },
  errorContainer: {
    paddingHorizontal: spacing[4],
    alignItems: 'center',
  },
  errorTitle: {
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  errorText: {
    textAlign: 'center',
    opacity: 0.8,
  },
});
