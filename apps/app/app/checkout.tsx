import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { spacing, useTheme } from '../design-system';
import Button from '../components/ui/Button';
import { ActivityCard } from '../components/cards';
import PurchaseSummary from '../components/checkout/PurchaseSummary';
import PaymentMethod from '../components/checkout/PaymentMethod';
import TotalSection from '../components/checkout/TotalSection';

export default function Checkout() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const theme = useTheme();

  const eventData = {
    title: 'EL CRUCE',
    date: '5 de Marzo, 2025',
    time: '10:00 PM',
    location: 'San Martin de los Andes, NQ',
    image:
      'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop',
    price: 2000,
    currency: 'Rs',
    quantity: 1,
  };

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
              id: eventData.id || '1',
              title: eventData.title,
              location: {
                address: eventData.location,
                latitude: 0,
                longitude: 0,
              },
              timeLeft: `${eventData.date} - ${eventData.time}`,
              banner: eventData.image,
              price: 'Free', // You can adjust this based on your data
            }}
            onPress={() => {
              // Handle activity press if needed
              console.log('Activity pressed in checkout');
            }}
          />
        </View>

        {/* Purchase Summary */}
        <PurchaseSummary
          quantity={eventData.quantity}
          price={eventData.price}
          currency={eventData.currency}
        />
      </ScrollView>

      {/* Bottom Payment Section */}
      <View
        style={[
          styles.paymentSection,
          { backgroundColor: theme.colors.neutral[0] },
        ]}
      >
        <PaymentMethod />

        <TotalSection total={eventData.price} currency={eventData.currency} />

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
});
