import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useAuthPrompt } from '../../contexts/AuthPromptContext';

export default function TabLayout() {
  const { session } = useAuth();
  const { showAuthPrompt } = useAuthPrompt();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#D5FF2C', // Your brand color
        tabBarInactiveTintColor: '#6B7280',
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
          bottom: 20,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          borderTopWidth: 0,
          height: 68,
          borderRadius: 38,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ color, size }) => (
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                height: 68,
              }}
            >
              <Ionicons name="home" size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ color, size }) => (
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                height: 68,
              }}
            >
              <Ionicons name="search" size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="activities"
        options={{
          tabBarIcon: ({ color, size }) => (
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                height: 68,
              }}
            >
              <Ionicons name="calendar" size={size} color={color} />
            </View>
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
          tabBarIcon: ({ color, size }) => (
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                height: 68,
              }}
            >
              <Ionicons name="person" size={size} color={color} />
            </View>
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
