import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

interface TabBarAvatarProps {
  avatarUrl?: string | null;
  name?: string | null;
  color: string;
  size: number;
  focused?: boolean;
}

function getInitial(name?: string | null): string | null {
  if (!name) return null;
  const trimmed = name.trim();
  if (trimmed.length === 0) return null;
  return trimmed[0]!.toUpperCase();
}

export function TabBarAvatar({
  avatarUrl,
  name,
  color,
  size,
  focused,
}: TabBarAvatarProps) {
  const containerStyle = [
    styles.container,
    {
      width: size,
      height: size,
      borderRadius: size / 2,
    },
  ];

  if (avatarUrl) {
    return (
      <View style={containerStyle}>
        <Image
          source={{ uri: avatarUrl }}
          style={[
            styles.avatar,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              opacity: focused ? 1 : 0.6,
            },
          ]}
          cachePolicy="memory-disk"
          contentFit="cover"
        />
      </View>
    );
  }

  const initial = getInitial(name);
  if (initial) {
    return (
      <View
        style={[
          containerStyle,
          styles.initialsContainer,
          { borderColor: color },
        ]}
      >
        <Text style={[styles.initialsText, { color, fontSize: size * 0.5 }]}>
          {initial}
        </Text>
      </View>
    );
  }

  return <Ionicons name="person" size={size} color={color} />;
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#f0f0f0',
  },
  initialsContainer: {
    borderWidth: 1.5,
  },
  initialsText: {
    fontWeight: '700',
  },
});
