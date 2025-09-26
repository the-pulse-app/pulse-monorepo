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
import { Ionicons } from '@expo/vector-icons';
import { spacing, useTheme, Text } from '../design-system';
import Button from '../components/ui/Button';
import { ActivityCard } from '../components/cards';
import PurchaseSummary from '../components/checkout/PurchaseSummary';
import PaymentMethod from '../components/checkout/PaymentMethod';
import TotalSection from '../components/checkout/TotalSection';

export default function Checkout() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);
  const [selectedSellable, setSelectedSellable] = useState(null);
  const [allSellables, setAllSellables] = useState([]);
  const [isSellableModalVisible, setIsSellableModalVisible] = useState(false);
  const theme = useTheme();

  // Load checkout data from sessionStorage or URL params
  useEffect(() => {
    // Try to get data from sessionStorage first (from dashboard)
    const storedData = sessionStorage?.getItem('checkoutData');
    if (storedData) {
      const data = JSON.parse(storedData);
      setCheckoutData(data);
      setSelectedSellable({
        id: data.sellableId,
        name: data.sellableName,
        description: data.sellableDescription,
        price: data.sellablePrice,
      });

      // Load all sellables if available
      if (data.allSellables) {
        setAllSellables(data.allSellables);
      } else {
        // Fallback with current sellable
        setAllSellables([
          {
            id: data.sellableId,
            name: data.sellableName,
            description: data.sellableDescription,
            price: data.sellablePrice,
          },
        ]);
      }
    } else {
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
        activityId: activityId || '1',
        activityTitle: 'EL CRUCE',
        activityDate: '5 de Marzo, 2025',
        activityTime: '10:00 PM',
        activityLocation: 'San Martin de los Andes, NQ',
        activityBanner:
          'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop',
        sellableId: '1',
        sellableName: 'Entrada General',
        sellableDescription: 'Acceso completo al evento',
        sellablePrice: 2000,
        quantity: 1,
      };
      setCheckoutData(fallbackData);
      setSelectedSellable(fallbackSellables[0]);
      setAllSellables(fallbackSellables);
    }
  }, [activityId]);

  if (!checkoutData || !selectedSellable) {
    return null; // Loading state
  }

  const handlePayment = () => {
    console.log('Starting payment...');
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
        <View style={styles.eventSection}>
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
        </View>

        {/* Purchase Summary */}
        <PurchaseSummary
          quantity={checkoutData.quantity}
          price={selectedSellable.price}
          currency="$"
          sellableName={selectedSellable.name}
          sellableDescription={selectedSellable.description}
        />

        {/* Add More Items Section */}
        {allSellables.length > 1 && (
          <View style={styles.addMoreSection}>
            <TouchableOpacity
              style={[
                styles.addMoreButton,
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
          </View>
        )}
      </ScrollView>

      {/* Bottom Payment Section */}
      <View
        style={[
          styles.paymentSection,
          { backgroundColor: theme.colors.neutral[0] },
        ]}
      >
        <PaymentMethod />

        <TotalSection total={selectedSellable.price} currency="$" />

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
                    backgroundColor:
                      selectedSellable.id === item.id
                        ? theme.colors.primary[900] + '20'
                        : 'transparent',
                  },
                ]}
                onPress={() => {
                  setSelectedSellable(item);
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
                  {selectedSellable.id === item.id && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={theme.colors.primary[400]}
                      style={styles.checkmark}
                    />
                  )}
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
  // Add More Section Styles
  addMoreSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  addMoreButton: {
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
});
