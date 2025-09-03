import React, { useState } from 'react';
import { View, StyleSheet, ImageBackground } from 'react-native';
import { BlurView } from 'expo-blur';
import {
  HomePage,
  ExplorePage,
  MiActivitiesPage,
  ProfilePage,
  ActivityDetailsPage,
  CheckoutPage,
  SuccessfulPurchasePage,
} from '../pages';
import TabNavigation from './TabNavigation';

type TabName = 'home' | 'explore' | 'activities' | 'profile';
type AppScreen = 'tabs' | 'activity-detail' | 'checkout' | 'success';

export default function MainApp() {
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('tabs');
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    null,
  );

  const handleActivityPress = (activityId: string) => {
    setSelectedActivityId(activityId);
    setCurrentScreen('activity-detail');
  };

  const handleBackToTabs = () => {
    setCurrentScreen('tabs');
    setSelectedActivityId(null);
  };

  const handleCheckout = () => {
    setCurrentScreen('checkout');
  };

  const handleNavigateToSuccess = () => {
    setCurrentScreen('success');
  };

  const handlePaymentComplete = () => {
    setCurrentScreen('tabs');
    setActiveTab('activities'); // Navigate to Mi Activities tab
    setSelectedActivityId(null);
  };

  const renderTabScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage onActivityPress={handleActivityPress} />;
      case 'explore':
        return <ExplorePage />;
      case 'activities':
        return <MiActivitiesPage onActivityPress={handleActivityPress} />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage onActivityPress={handleActivityPress} />;
    }
  };

  const renderCurrentScreen = () => {
    if (currentScreen === 'activity-detail') {
      return (
        <ActivityDetailsPage
          onBack={handleBackToTabs}
          onPurchase={handleCheckout}
        />
      );
    }
    if (currentScreen === 'checkout') {
      return (
        <CheckoutPage
          onBack={handleBackToTabs}
          onPaymentComplete={handlePaymentComplete}
          onNavigateToSuccess={handleNavigateToSuccess}
        />
      );
    }
    if (currentScreen === 'success') {
      return (
        <SuccessfulPurchasePage
          onClose={handlePaymentComplete}
          onContinue={handlePaymentComplete}
        />
      );
    }
    return renderTabScreen();
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1200&fit=crop',
        }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.content}>{renderCurrentScreen()}</View>
        {currentScreen === 'tabs' && (
          <TabNavigation activeTab={activeTab} onTabPress={setActiveTab} />
        )}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
  },
});
