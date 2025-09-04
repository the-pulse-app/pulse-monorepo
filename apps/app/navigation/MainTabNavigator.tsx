import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../design-system';
import { MainTabParamList } from './types';
import HomeStack from './HomeStack';
import ExploreStack from './ExploreStack';
import ActivitiesStack from './ActivitiesStack';
import ProfileStack from './ProfileStack';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const routeName = getFocusedRouteNameFromRoute(route) ?? '';
        const hideTabBar = ['ActivityDetails', 'Checkout', 'Success'].includes(
          routeName,
        );

        return {
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: hideTabBar
            ? { display: 'none' }
            : {
                marginLeft: '10%',
                marginRight: '10%',
                position: 'absolute',
                bottom: 20,
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                borderTopWidth: 0,
                height: 68,
                borderRadius: 38,
                paddingBottom: 12,
                paddingTop: 12,
                paddingHorizontal: 0,
                shadowColor: '#000',
                shadowOffset: {
                  width: 0,
                  height: 4,
                },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              },
          // tabBarBackground: () => (
          //   <BlurView
          //     style={{
          //       borderRadius: 4000,
          //       width: '100%',
          //       height: '100%',
          //       paddingTop: 12,
          //       paddingHorizontal: 0,
          //       shadowColor: '#000',
          //       shadowOffset: {
          //         width: 0,
          //         height: 4,
          //       },
          //       shadowOpacity: 0.3,
          //       shadowRadius: 8,
          //       display: 'flex',
          //     }}
          //     intensity={80}
          //     tint="dark"
          //   />
          // ),
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'HomeStack') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'ExploreStack') {
              iconName = focused ? 'search' : 'search-outline';
            } else if (route.name === 'ActivitiesStack') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else if (route.name === 'ProfileStack') {
              iconName = focused ? 'person' : 'person-outline';
            } else {
              iconName = 'help-outline';
            }

            return <Ionicons name={iconName} size={24} color={color} />;
          },
          tabBarActiveTintColor: theme.colors.primary[500],
          tabBarInactiveTintColor: theme.colors.neutral[300],
        };
      }}
    >
      <Tab.Screen
        name="HomeStack"
        component={HomeStack}
        options={{ tabBarLabel: '' }}
      />
      <Tab.Screen
        name="ExploreStack"
        component={ExploreStack}
        options={{ tabBarLabel: '' }}
      />
      <Tab.Screen
        name="ActivitiesStack"
        component={ActivitiesStack}
        options={{ tabBarLabel: '' }}
      />
      <Tab.Screen
        name="ProfileStack"
        component={ProfileStack}
        options={{ tabBarLabel: '' }}
      />
    </Tab.Navigator>
  );
}
