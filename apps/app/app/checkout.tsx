import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  orderControllerCreateOrder,
  profileControllerGetMyProfile,
  getProfileControllerGetMyProfileQueryKey,
} from '@pulse/api-client/react';
import { spacing, useTheme, Text, useSnackbar } from '../design-system';
import Button from '../components/ui/Button';
import PaymentMethod from '../components/checkout/PaymentMethod';
import TotalSection from '../components/checkout/TotalSection';
import SellableItem from '../components/SellableItem';

// Define types
interface CheckoutData {
  activityId: string;
  activityTitle: string;
  activityBanner: string;
  activityLocation: string;
  activityDate: string;
  activityTime: string;
  sellables: Sellable[];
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
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isSellableModalVisible, setIsSellableModalVisible] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [shouldLoadFromAPI, setShouldLoadFromAPI] = useState(false);
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();

  // Fallback API call for user profile if not cached
  const {
    data: apiUserProfile,
    isPending: isApiProfileLoading,
    error: apiProfileError,
  } = useQuery({
    queryKey: getProfileControllerGetMyProfileQueryKey(),
    queryFn: () => profileControllerGetMyProfile(),
    enabled: shouldLoadFromAPI, // Only run if we need to fallback to API
  });

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: (orderRequest: any) => orderControllerCreateOrder(orderRequest),
    onSuccess: (response: any) => {
      setIsProcessingPayment(false);

      // Check if this is actually an error response (4xx)
      if (response.isError) {
        const errorMessage =
          response.error?.message || 'Error al procesar la orden';
        showError(errorMessage, {
          action: {
            label: 'Reintentar',
            onPress: () => {
              // Allow user to retry the payment
            },
          },
        });
        return;
      }

      // Success case - handle external URL if provided
      if (response.url) {
        Linking.openURL(response.url);
      }

      showSuccess('¡Orden creada exitosamente!');
      // Navigate to feedback page with order ID for polling
      router.push(`/feedback?orderId=${response.order.id}`);
    },
    onError: (error) => {
      setIsProcessingPayment(false);

      // This will only be called for 5xx errors or network errors
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Error del servidor. Por favor intenta de nuevo.';

      showError(errorMessage, {
        action: {
          label: 'Reintentar',
          onPress: () => {
            // Allow user to retry the payment
          },
        },
      });
    },
  });

  // Load checkout data and user profile from AsyncStorage
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load checkout data
        const storedCheckoutData = await AsyncStorage.getItem('checkoutData');
        if (storedCheckoutData) {
          const data: CheckoutData = JSON.parse(storedCheckoutData);
          setCheckoutData(data);

          // Initialize cart with first sellable if available
          if (data.sellables && data.sellables.length > 0) {
            setCartItems([{ ...data.sellables[0], quantity: 1 }]);
          }
        } else {
          // If no checkout data, redirect back
          router.back();
          return;
        }

        // Load cached user profile
        const storedProfile = await AsyncStorage.getItem('userProfile');
        if (storedProfile) {
          const profile = JSON.parse(storedProfile);
          setUserProfile(profile);
          setIsLoadingProfile(false);
        } else {
          // Trigger API fallback
          setShouldLoadFromAPI(true);
        }
      } catch (error) {
        showError('Error al cargar los datos. Por favor intenta de nuevo.');
        router.back();
      }
    };

    loadData();
  }, []);

  // Handle API fallback response
  useEffect(() => {
    if (shouldLoadFromAPI) {
      if (apiUserProfile) {
        setUserProfile(apiUserProfile);
        // Cache it for next time
        AsyncStorage.setItem('userProfile', JSON.stringify(apiUserProfile));
        setIsLoadingProfile(false);
        setShouldLoadFromAPI(false);
      } else if (apiProfileError) {
        showError(
          'No se pudo cargar el perfil de usuario. Por favor inicia sesión nuevamente.',
        );
        router.back();
      }
    }
  }, [apiUserProfile, apiProfileError, shouldLoadFromAPI]);

  // Show loading state while fetching user profile or if no checkout data
  if (
    isLoadingProfile ||
    isApiProfileLoading ||
    !checkoutData ||
    cartItems.length === 0 ||
    !userProfile
  ) {
    return (
      <View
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
      </View>
    );
  }

  // Cart management function
  const handleQuantityChange = (sellableId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      // Don't allow removing the last item if it would make cart empty
      if (cartItems.length === 1) {
        return; // Keep at least 1 item in cart
      }
      // Remove from cart
      setCartItems(cartItems.filter((item) => item.id !== sellableId));
    } else {
      const existingItem = cartItems.find((item) => item.id === sellableId);
      if (existingItem) {
        // Update existing item
        setCartItems(
          cartItems.map((item) =>
            item.id === sellableId ? { ...item, quantity: newQuantity } : item,
          ),
        );
      } else {
        // Add new item to cart
        const sellable = checkoutData.sellables.find(
          (s) => s.id === sellableId,
        );
        if (sellable) {
          setCartItems([...cartItems, { ...sellable, quantity: newQuantity }]);
        }
      }
    }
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
    if (!userProfile) {
      showError(
        'No se pudo cargar el perfil de usuario. Por favor inicia sesión nuevamente.',
      );
      return;
    }

    setIsProcessingPayment(true);

    // Calculate totals based on correct structure:
    // subtotal = total price before service fee
    // service = service fee charged by us (15%)
    // total = subtotal + service
    const subtotal = getTotalPrice();
    const service = Math.round(subtotal * 0.15); // 15% service fee
    const total = subtotal + service;

    // Prepare order items
    const orderItems = cartItems.map((item) => ({
      sellableId: item.id,
      quantity: item.quantity,
    }));

    // Create order request matching API expectations
    // Note: API expects 'amount' field, but our business logic uses 'subtotal'
    const orderRequest = {
      subtotal, // API expects 'amount' for subtotal
      service,
      total,
      items: orderItems,
    };

    createOrderMutation.mutate(orderRequest);
  };

  return (
    <View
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
            <SellableItem
              key={item.id}
              sellable={item}
              quantity={item.quantity}
              onQuantityChange={handleQuantityChange}
              variant="cart"
              disabled={cartItems.length === 1 && item.quantity === 1}
            />
          ))}

          {/* Add More Items Cell */}
          {checkoutData.sellables.length > 1 && (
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

        <TotalSection
          subtotal={getTotalPrice()}
          service={Math.round(getTotalPrice() * 0.15)}
          total={getTotalPrice() + Math.round(getTotalPrice() * 0.15)}
          currency="$"
        />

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
        <View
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
            data={checkoutData.sellables}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.sellablesList}
            renderItem={({ item }) => {
              const currentQuantity =
                cartItems.find((cartItem) => cartItem.id === item.id)
                  ?.quantity || 0;
              return (
                <SellableItem
                  sellable={item}
                  quantity={currentQuantity}
                  onQuantityChange={(sellableId, newQuantity) => {
                    handleQuantityChange(sellableId, newQuantity);
                    if (newQuantity > 0) {
                      setIsSellableModalVisible(false);
                    }
                  }}
                  variant="modal"
                />
              );
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing[14],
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
  // Loading State
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
});
