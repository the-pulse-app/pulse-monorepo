import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivitiesStackParamList } from './types';
import {
  MiActivitiesPage,
  ActivityDetailsPage,
  CheckoutPage,
  SuccessfulPurchasePage,
} from '../pages';

const Stack = createStackNavigator<ActivitiesStackParamList>();

export default function ActivitiesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="Activities" component={MiActivitiesPage} />
      <Stack.Screen name="ActivityDetails" component={ActivityDetailsPage} />
      <Stack.Screen name="Checkout" component={CheckoutPage} />
      <Stack.Screen name="Success" component={SuccessfulPurchasePage} />
    </Stack.Navigator>
  );
}
