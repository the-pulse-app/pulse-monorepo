import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { componentBorders } from '../../design-system';

interface TabBarAvatarProps {
  avatarUrl?: string | null;
  color: string;
  size: number;
  focused?: boolean;
}

export function TabBarAvatar({ avatarUrl, color, size, focused }: TabBarAvatarProps) {
  const avatarSize = size;
  const containerStyle = [
    styles.container,
    {
      width: avatarSize,
      height: avatarSize,
      borderRadius: avatarSize / 2,
    }
  ];

  // Show avatar image if available
  if (avatarUrl) {
    return (
      <View style={containerStyle}>
        <Image
          source={{ uri: avatarUrl }}
          style={[
            styles.avatar,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
              opacity: focused ? 1 : 0.6, // Dimmed when not focused
            }
          ]}
          cachePolicy="memory-disk"
          contentFit="cover"
        />
      </View>
    );
  }

  // Fallback to person icon
  return (
    <Ionicons
      name="person"
      size={size}
      color={color}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#f0f0f0', // Light background while loading
  },
});