import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import {
  activityControllerFindActivityById,
  getActivityControllerFindActivityByIdQueryKey,
} from '@pulse/api-client/react';
import { spacing, useTheme, Text } from '../design-system';
import Button from '../components/ui/Button';
import PaymentMethod from '../components/checkout/PaymentMethod';
import TotalSection from '../components/checkout/TotalSection';

// Define types
interface CheckoutData {
  activityId: string;
  activityTitle: string;
  activityBanner: string;
  activityLocation: string;
  activityDate: string;
  activityTime: string;
}

interface Sellable {
  id: string;
  name: string;
  description: string;
  price: number;
}

interface CartItem extends Sellable {
  quantity: number;
}

export default function Checkout() {
  const router = useRouter();
  const { activityId, data: urlData } = useLocalSearchParams();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [allSellables, setAllSellables] = useState<Sellable[]>([]);
  const [isSellableModalVisible, setIsSellableModalVisible] = useState(false);
  const theme = useTheme();

  // Get activity data from API if activityId is provided
  const {
    data: activityData,
    isPending: isLoadingActivity,
    error: activityError,
  } = useQuery({
    queryKey: getActivityControllerFindActivityByIdQueryKey(
      Array.isArray(activityId) ? activityId[0] : activityId || '',
    ),
    queryFn: () =>
      activityControllerFindActivityById(
        Array.isArray(activityId) ? activityId[0] : activityId || '',
      ),
    enabled: !!activityId, // Only run query if activityId exists
  });

  // Load checkout data from API, AsyncStorage or URL params
  useEffect(() => {
    const loadCheckoutData = async () => {
      try {
        let dataToUse = null;

        // Priority 1: Use activity data from API if available
        if (activityData && !isLoadingActivity) {
          const formattedDate = new Date(
            activityData.startDate,
          ).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });

          const formattedTime = new Date(
            activityData.startDate,
          ).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
          });

          dataToUse = {
            activityId: activityData.id,
            activityTitle: activityData.title || 'Sin título',
            activityBanner: activityData.banner || '',
            activityLocation: activityData.location?.address || 'Sin ubicación',
            activityDate: formattedDate,
            activityTime: formattedTime,
          };

          // Set all sellables
          const sellables: Sellable[] =
            activityData.sellables?.map((sellable: any) => ({
              id: sellable.id,
              name: sellable.name,
              description: sellable.description || '',
              price: sellable.price,
            })) || [];

          setAllSellables(sellables);

          // Initialize cart with first sellable if available
          if (sellables.length > 0) {
            setCartItems([{ ...sellables[0], quantity: 1 }]);
          }
        }
        // Priority 2: Check if there's data in URL parameters
        else if (urlData && typeof urlData === 'string') {
          try {
            dataToUse = JSON.parse(decodeURIComponent(urlData));
            // Store in AsyncStorage for future use
            await AsyncStorage.setItem(
              'checkoutData',
              JSON.stringify(dataToUse),
            );
          } catch (error) {
            console.warn('Error parsing URL data:', error);
          }
        }
        // Priority 3: Try to get data from AsyncStorage
        else {
          const storedData = await AsyncStorage.getItem('checkoutData');
          if (storedData) {
            dataToUse = JSON.parse(storedData);
          }
        }

        if (dataToUse) {
          setCheckoutData(dataToUse);
        } else if (!activityData || isLoadingActivity) {
          // Fallback to hardcoded data if no stored data
          const fallbackSellables = [
            {
              id: '1',
              name: 'Entrada General',
              description: 'Acceso completo al evento',
              price: 2000,
            },
            {
              id: '2',
              name: 'Entrada VIP',
              description: 'Acceso VIP con beneficios adicionales',
              price: 3500,
            },
            {
              id: '3',
              name: 'Pase de Día',
              description: 'Acceso solo para el día del evento',
              price: 1500,
            },
          ];

          const fallbackData = {
            activityId: Array.isArray(activityId)
              ? activityId[0]
              : activityId || '1',
            activityTitle: 'EL CRUCE',
            activityDate: '5 de Marzo, 2025',
            activityTime: '10:00 PM',
            activityLocation: 'San Martin de los Andes, NQ',
            activityBanner:
              'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop',
          };
          setCheckoutData(fallbackData);
          setAllSellables(fallbackSellables);
          setCartItems([{ ...fallbackSellables[0], quantity: 1 }]);
        }
      } catch (error) {
        console.error('Error loading checkout data:', error);
        // If there's an error, fall back to hardcoded data
        const fallbackSellables = [
          {
            id: '1',
            name: 'Entrada General',
            description: 'Acceso completo al evento',
            price: 2000,
          },
        ];

        const fallbackData = {
          activityId: Array.isArray(activityId)
            ? activityId[0]
            : activityId || '1',
          activityTitle: 'EL CRUCE',
          activityDate: '5 de Marzo, 2025',
          activityTime: '10:00 PM',
          activityLocation: 'San Martin de los Andes, NQ',
          activityBanner:
            'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop',
        };
        setCheckoutData(fallbackData);
        setAllSellables(fallbackSellables);
        setCartItems([{ ...fallbackSellables[0], quantity: 1 }]);
      }
    };

    loadCheckoutData();
  }, [activityId, urlData, activityData, isLoadingActivity]);

  // Show loading state while fetching activity data or if no checkout data
  if (isLoadingActivity || !checkoutData || cartItems.length === 0) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: theme.colors.neutral[1000] },
        ]}
      >
        <View style={styles.loadingContainer}>
          <Text variant="h2" color="inverse">
            Cargando...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show error state if activity failed to load
  if (activityError && activityId) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: theme.colors.neutral[1000] },
        ]}
      >
        <View style={styles.errorContainer}>
          <Text variant="h2" color="inverse">
            Error al cargar la actividad
          </Text>
          <Button
            title="Volver"
            onPress={() => router.back()}
            variant="primary"
            style={styles.errorButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  // Cart management functions
  const addToCart = (sellable: Sellable) => {
    const existingItem = cartItems.find((item) => item.id === sellable.id);
    if (existingItem) {
      updateQuantity(sellable.id, existingItem.quantity + 1);
    } else {
      setCartItems([...cartItems, { ...sellable, quantity: 1 }]);
    }
  };

  const updateQuantity = (sellableId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      // Don't allow removing the last item if it would make cart empty
      if (cartItems.length === 1) {
        return; // Keep at least 1 item in cart
      }
      removeFromCart(sellableId);
    } else {
      setCartItems(
        cartItems.map((item) =>
          item.id === sellableId ? { ...item, quantity: newQuantity } : item,
        ),
      );
    }
  };

  const removeFromCart = (sellableId: string) => {
    // Don't allow removing the last item if it would make cart empty
    if (cartItems.length <= 1) {
      return;
    }
    setCartItems(cartItems.filter((item) => item.id !== sellableId));
  };

  // Calculate total
  const getTotalPrice = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const handlePayment = () => {
    console.log('Starting payment...');
    console.log('Cart items:', cartItems);
    console.log('Total:', getTotalPrice());
    setIsProcessingPayment(true);

    // Simulate payment processing
    setTimeout(() => {
      console.log('Payment complete, navigating to success screen...');
      setIsProcessingPayment(false);
      router.push('/success');
    }, 2000);
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.colors.neutral[1000] },
      ]}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={theme.colors.neutral[0]}
            />
          </TouchableOpacity>
        </View>

        {/* Event Details */}
        {/* <View style={styles.eventSection}>
          <ActivityCard
            activity={{
              id: checkoutData.activityId,
              title: checkoutData.activityTitle,
              location: {
                address: checkoutData.activityLocation,
                latitude: 0,
                longitude: 0,
              },
              timeLeft: `${checkoutData.activityDate} - ${checkoutData.activityTime}`,
              banner: checkoutData.activityBanner,
              price: `$${selectedSellable.price}`,
            }}
            onPress={() => {
              // Handle activity press if needed
              console.log('Activity pressed in checkout');
            }}
          />
        </View> */}

        {/* Selected Items Section */}
        <View style={styles.selectedItemsSection}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Items en el carrito ({getTotalItems()})
          </Text>

          {/* Cart Items */}
          {cartItems.map((item) => (
            <View
              key={item.id}
              style={[
                styles.selectedItem,
                { borderColor: theme.colors.neutral[700] },
              ]}
            >
              <View style={styles.itemDetails}>
                <Text variant="body1" color="inverse" style={styles.itemName}>
                  {item.name}
                </Text>
                {item.description && (
                  <Text
                    variant="body2"
                    color="inverse"
                    style={styles.itemDescription}
                  >
                    {item.description}
                  </Text>
                )}
              </View>

              <View style={styles.itemPriceSection}>
                <Text variant="h2" color="brand" style={styles.itemPrice}>
                  ${item.price * item.quantity}
                </Text>

                {/* Quantity Controls */}
                <View style={styles.quantityControls}>
                  <TouchableOpacity
                    style={[
                      styles.quantityButton,
                      { backgroundColor: theme.colors.neutral[800] },
                      // Disable button if it's the last item and quantity is 1
                      cartItems.length === 1 &&
                        item.quantity === 1 && { opacity: 0.5 },
                    ]}
                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    disabled={cartItems.length === 1 && item.quantity === 1}
                  >
                    <Ionicons
                      name="remove"
                      size={16}
                      color={theme.colors.neutral[0]}
                    />
                  </TouchableOpacity>
                  <Text
                    variant="body1"
                    color="inverse"
                    style={styles.quantityText}
                  >
                    {item.quantity}
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.quantityButton,
                      { backgroundColor: theme.colors.neutral[800] },
                    ]}
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Ionicons
                      name="add"
                      size={16}
                      color={theme.colors.neutral[0]}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}

          {/* Add More Items Cell */}
          {allSellables.length > 1 && (
            <TouchableOpacity
              style={[
                styles.addMoreItem,
                { borderColor: theme.colors.neutral[700] },
              ]}
              onPress={() => setIsSellableModalVisible(true)}
            >
              <View
                style={[
                  styles.addIcon,
                  { backgroundColor: theme.colors.neutral[800] },
                ]}
              >
                <Ionicons
                  name="add"
                  size={20}
                  color={theme.colors.primary[400]}
                />
              </View>
              <View style={styles.addMoreText}>
                <Text
                  variant="body1"
                  color="inverse"
                  style={styles.addMoreLabel}
                >
                  Agregar más items
                </Text>
                <Text
                  variant="body2"
                  color="inverse"
                  style={styles.addMoreSubtext}
                >
                  Ver todas las opciones disponibles
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.neutral[400]}
              />
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Bottom Payment Section */}
      <View
        style={[
          styles.paymentSection,
          { backgroundColor: theme.colors.neutral[0] },
        ]}
      >
        <PaymentMethod />

        <TotalSection total={getTotalPrice()} currency="$" />

        <Button
          title={isProcessingPayment ? 'PROCESANDO...' : 'PAGAR'}
          onPress={handlePayment}
          variant="primary"
          size="large"
          fullWidth={true}
          style={styles.payButton}
          disabled={isProcessingPayment}
          loading={isProcessingPayment}
        />
      </View>

      {/* Sellable Selection Modal */}
      <Modal
        visible={isSellableModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsSellableModalVisible(false)}
      >
        <SafeAreaView
          style={[
            styles.modalContainer,
            { backgroundColor: theme.colors.neutral[1000] },
          ]}
        >
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text variant="h2" color="inverse" style={styles.modalTitle}>
              Seleccionar Item
            </Text>
            <TouchableOpacity
              onPress={() => setIsSellableModalVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons
                name="close"
                size={24}
                color={theme.colors.neutral[0]}
              />
            </TouchableOpacity>
          </View>

          {/* Sellables List */}
          <FlatList
            data={allSellables}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.sellablesList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.sellableItem,
                  {
                    borderColor: theme.colors.neutral[700],
                    backgroundColor: 'transparent',
                  },
                ]}
                onPress={() => {
                  addToCart(item);
                  setIsSellableModalVisible(false);
                }}
              >
                <View style={styles.sellableInfo}>
                  <Text
                    variant="body1"
                    color="inverse"
                    style={styles.sellableName}
                  >
                    {item.name}
                  </Text>
                  {item.description && (
                    <Text
                      variant="body2"
                      color="inverse"
                      style={styles.sellableDescription}
                    >
                      {item.description}
                    </Text>
                  )}
                </View>
                <View style={styles.sellablePrice}>
                  <Text variant="h2" color="brand" style={styles.priceText}>
                    ${item.price}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[4],
  },
  backButton: {
    padding: spacing[2],
    alignSelf: 'flex-start',
  },
  eventSection: {
    paddingHorizontal: 20,
    marginBottom: spacing[4],
  },
  paymentSection: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[2], // Extra padding for safe area
  },
  payButton: {
    marginBottom: 16,
  },
  // Selected Items Section Styles
  selectedItemsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
    fontSize: 18,
    fontWeight: '600',
  },
  selectedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemQuantity: {
    fontWeight: '700',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  itemDescription: {
    opacity: 0.7,
    fontSize: 12,
  },
  itemPrice: {
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  itemPriceSection: {
    alignItems: 'center',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    marginHorizontal: 12,
    minWidth: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
  addMoreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 12,
    borderStyle: 'dashed',
  },
  addIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addMoreText: {
    flex: 1,
  },
  addMoreLabel: {
    fontWeight: '600',
    marginBottom: 2,
  },
  addMoreSubtext: {
    opacity: 0.7,
    fontSize: 12,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  sellablesList: {
    padding: 20,
  },
  sellableItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  sellableInfo: {
    flex: 1,
  },
  sellableName: {
    fontWeight: '600',
    marginBottom: 4,
  },
  sellableDescription: {
    opacity: 0.7,
    fontSize: 12,
  },
  sellablePrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontWeight: '700',
  },
  checkmark: {
    marginTop: 4,
  },
  // Loading and Error States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorButton: {
    marginTop: 20,
    minWidth: 120,
  },
});
