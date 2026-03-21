import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../design-system';
import { TabBarAvatar } from '../../components/ui/TabBarAvatar';

export default function TabsLayout() {
  const { session, showAuthPrompt, userProfile } = useAuth();
  const theme = useTheme();
  const hasLedger = Boolean(
    (userProfile as { ledgerId?: string | null } | null)?.ledgerId,
  );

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
        tabBarStyle: {
          marginLeft: '11%',
          marginRight: '11%',
          position: 'absolute',
          bottom: 25,
          backgroundColor: theme.colors.overlay.black.strong,
          borderTopWidth: 0,
          height: 60,
          borderRadius: 30,
          shadowColor: theme.colors.neutral[1000],
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.3,
          shadowRadius: 8,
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
      {hasLedger ? (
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
      ) : null}
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarAvatar
              avatarUrl={userProfile?.avatar}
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
