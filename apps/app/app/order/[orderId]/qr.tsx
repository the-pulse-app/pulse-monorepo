import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { BlurView } from 'expo-blur';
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
  const scrollViewRef = useRef<ScrollView>(null);

  const {
    data: order,
    isLoading,
    error,
  } = useQuery({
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
    const newIndex =
      currentTicketIndex > 0 ? currentTicketIndex - 1 : tickets.length - 1;
    setCurrentTicketIndex(newIndex);
    scrollViewRef.current?.scrollTo({
      x: newIndex * SCREEN_WIDTH,
      animated: true,
    });
  };

  const handleNextTicket = () => {
    const newIndex =
      currentTicketIndex < tickets.length - 1 ? currentTicketIndex + 1 : 0;
    setCurrentTicketIndex(newIndex);
    scrollViewRef.current?.scrollTo({
      x: newIndex * SCREEN_WIDTH,
      animated: true,
    });
  };

  const onScrollEnd = (event: any) => {
    const pageIndex = Math.round(
      event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
    );
    setCurrentTicketIndex(pageIndex);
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
  const activityBanner =
    typeof order?.activity?.banner === 'string'
      ? order.activity.banner
      : (order?.activity?.banner as any)?.url ||
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=400&fit=crop';

  return (
    <View style={styles.container}>
      {/* Background with Blur */}
      <ImageBackground
        source={{ uri: activityBanner }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          {/* Header Navigation */}
          <View style={styles.headerNav}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
            </TouchableOpacity>
          </View>

          {/* Activity Title */}
          <View style={styles.titleSection}>
            <Text variant="h1" color="inverse" style={styles.activityTitle}>
              {order?.activity?.title || 'Tu Ticket'}
            </Text>
          </View>

          {/* QR Carousel */}
          <View style={styles.carouselContainer}>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onScrollEnd}
              style={styles.carousel}
              contentContainerStyle={styles.carouselContent}
            >
              {tickets.map((ticket, index) => (
                <View key={ticket.id} style={styles.qrPage}>
                  <View style={styles.qrContainer}>
                    <View style={styles.qrBorder}>
                      <QRCodeDisplay
                        data={ticket.qrData}
                        size={Math.min(SCREEN_WIDTH * 0.65, 280)}
                        showLabel={false}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>

            {/* Navigation Arrows (only show if more than one ticket) */}
            {tickets.length > 1 && (
              <>
                <TouchableOpacity
                  style={[styles.navArrow, styles.navArrowLeft]}
                  onPress={handlePreviousTicket}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="chevron-back"
                    size={28}
                    color={colors.neutral[0]}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.navArrow, styles.navArrowRight]}
                  onPress={handleNextTicket}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={28}
                    color={colors.neutral[0]}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Pagination Dots */}
          {tickets.length > 1 && (
            <View style={styles.pagination}>
              {tickets.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === currentTicketIndex && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>
          )}

          {/* Bottom Action Button */}
          <View style={styles.bottomSection}>
            <TouchableOpacity style={styles.actionButton}>
              <View style={styles.actionButtonContent}>
                <Ionicons
                  name="qr-code"
                  size={24}
                  color={colors.neutral[1000]}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  headerNav: {
    position: 'absolute',
    top: spacing[14],
    left: spacing[3],
    right: spacing[3],
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    paddingTop: spacing[20],
    paddingHorizontal: spacing[4],
    alignItems: 'center',
  },
  activityTitle: {
    textAlign: 'center',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  carouselContainer: {
    flex: 1,
    marginTop: spacing[8],
  },
  carousel: {
    flex: 1,
  },
  carouselContent: {
    alignItems: 'center',
  },
  qrPage: {
    width: SCREEN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
  },
  qrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrBorder: {
    backgroundColor: colors.neutral[0],
    padding: spacing[4],
    borderRadius: 16,
    borderWidth: 4,
    borderColor: colors.primary[400],
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  navArrow: {
    position: 'absolute',
    top: '50%',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  navArrowLeft: {
    left: spacing[4],
  },
  navArrowRight: {
    right: spacing[4],
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing[4],
    gap: spacing[2],
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: colors.neutral[0],
  },
  bottomSection: {
    paddingBottom: spacing[10],
    paddingHorizontal: spacing[6],
    alignItems: 'center',
  },
  actionButton: {
    backgroundColor: '#D4FF00',
    borderRadius: 50,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[8],
    width: '100%',
    maxWidth: 300,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
