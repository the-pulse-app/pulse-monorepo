import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { spacing, useTheme, Text } from '../design-system';
import Button from '../components/ui/Button';
import EventCard from '../components/checkout/EventCard';
import PurchaseSummary from '../components/checkout/PurchaseSummary';
import PaymentMethod from '../components/checkout/PaymentMethod';
import TotalSection from '../components/checkout/TotalSection';
import {
  HomeStackParamList,
  ActivitiesStackParamList,
} from '../navigation/types';

type CheckoutScreenNavigationProp = StackNavigationProp<
  HomeStackParamList | ActivitiesStackParamList,
  'Checkout'
>;

type CheckoutScreenRouteProp = RouteProp<
  HomeStackParamList | ActivitiesStackParamList,
  'Checkout'
>;

export default function CheckoutPage() {
  const navigation = useNavigation<CheckoutScreenNavigationProp>();
  const route = useRoute<CheckoutScreenRouteProp>();
  const { activityId } = route.params;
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
      navigation.navigate('Success');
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
            onPress={() => navigation.goBack()}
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
          <EventCard
            title={eventData.title}
            date={eventData.date}
            time={eventData.time}
            location={eventData.location}
            imageUri={eventData.image}
          />
        </View>

        {/* Purchase Summary */}
        <PurchaseSummary
          quantity={eventData.quantity}
          price={eventData.price}
          currency={eventData.currency}
        />

        {/* Spacer for bottom content */}
        <View style={styles.spacer} />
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
  spacer: {
    height: 100,
  },
  paymentSection: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing[6],
  },
  payButton: {
    marginBottom: 16,
  },
});
