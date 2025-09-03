import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../design-system';

type TabName = 'home' | 'explore' | 'activities' | 'profile';

interface TabNavigationProps {
  activeTab: TabName;
  onTabPress: (tab: TabName) => void;
}

export default function TabNavigation({
  activeTab,
  onTabPress,
}: TabNavigationProps) {
  const theme = useTheme();

  const tabs = [
    {
      key: 'home' as const,
      icon: 'home-outline' as const,
      activeIcon: 'home' as const,
    },
    {
      key: 'explore' as const,
      icon: 'search-outline' as const,
      activeIcon: 'search' as const,
    },
    {
      key: 'activities' as const,
      icon: 'calendar-outline' as const,
      activeIcon: 'calendar' as const,
    },
    {
      key: 'profile' as const,
      icon: 'person-outline' as const,
      activeIcon: 'person' as const,
      isProfile: true,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabPress(tab.key)}
            activeOpacity={0.7}
          >
            {tab.isProfile ? (
              <View style={styles.profileContainer}>
                <Image
                  source={{
                    uri: 'https://www.google.com/url?sa=i&url=https%3A%2F%2Fwww.shutterstock.com%2Fsearch%2Fselfie-training%3Fpage%3D5&psig=AOvVaw1FduOFaJQGrzLvHcPlfJFS&ust=1756995223807000&source=images&cd=vfe&opi=89978449&ved=0CBUQjRxqFwoTCJiigLTjvI8DFQAAAAAdAAAAABAE',
                  }}
                  style={styles.profileImage}
                />
              </View>
            ) : (
              <Ionicons
                name={activeTab === tab.key ? tab.activeIcon : tab.icon}
                size={24}
                color={
                  activeTab === tab.key
                    ? theme.colors.primary[500]
                    : theme.colors.neutral[300]
                }
              />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 34, // Safe area bottom padding
    paddingTop: 12,
  },
  tabBar: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    flexDirection: 'row',
    borderRadius: 38,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'space-around',
    // shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  profileContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});
