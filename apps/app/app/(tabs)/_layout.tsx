import React from 'react';
import { StyleSheet, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../design-system';
import { TabBarAvatar } from '../../components/ui/TabBarAvatar';

export default function TabsLayout() {
  const { session, showAuthPrompt, userProfile } = useAuth();
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary[500],
        tabBarInactiveTintColor: theme.colors.neutral[500],
        tabBarLabelStyle: {
          display: 'none',
        },
        tabBarBadgeStyle: {
          display: 'none',
        },
        tabBarBackground: () => (
          <BlurView
            intensity={Platform.OS === 'android' ? 80 : 50}
            tint="dark"
            experimentalBlurMethod="dimezisBlurView"
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: 30,
                overflow: 'hidden',
                backgroundColor: theme.colors.overlay.black.softer,
                borderWidth: 1,
                borderColor: theme.colors.overlay.white.soft,
              },
            ]}
          />
        ),
        tabBarStyle: {
          marginLeft: '11%',
          marginRight: '11%',
          position: 'absolute',
          bottom: 25,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          height: 60,
          borderRadius: 30,
          elevation: 0,
          paddingBottom: 12,
          paddingTop: 10,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="activities"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="ticket-outline" size={size} color={color} />
          ),
        }}
        listeners={{
          tabPress: (e) => {
            if (!session) {
              e.preventDefault();
              showAuthPrompt();
            }
          },
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" size={size} color={color} />
          ),
        }}
        listeners={{
          tabPress: (e) => {
            if (!session) {
              e.preventDefault();
              showAuthPrompt();
            }
          },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarAvatar
              avatarUrl={userProfile?.avatar}
              name={userProfile?.name}
              color={color}
              size={size}
              focused={focused}
            />
          ),
        }}
        listeners={{
          tabPress: (e) => {
            if (!session) {
              e.preventDefault();
              showAuthPrompt();
            }
          },
        }}
      />
    </Tabs>
  );
}
