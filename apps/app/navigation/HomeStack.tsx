import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeStackParamList } from './types';
import {
  HomePage,
  ActivityDetailsPage,
  CheckoutPage,
  SuccessfulPurchasePage,
} from '../pages';

const Stack = createStackNavigator<HomeStackParamList>();

export default function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="Home" component={HomePage} />
      <Stack.Screen name="ActivityDetails" component={ActivityDetailsPage} />
      <Stack.Screen name="Checkout" component={CheckoutPage} />
      <Stack.Screen name="Success" component={SuccessfulPurchasePage} />
    </Stack.Navigator>
  );
}
