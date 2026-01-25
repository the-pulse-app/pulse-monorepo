import React from 'react';
import { View, Image, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type AvatarProps = {
    uri?: string;
    size?: number;
    style?: StyleProp<ViewStyle>;
};

export function Avatar({ uri, size = 40, style }: AvatarProps) {
    const iconSize = size * 0.5; // mitad del avatar, igual que antes
    const bgColor = '#CDDC2A33'; // equivalente a bg-primary/10, ajusta al color de tu diseño
    const iconColor = '#CDDC2A'; // text-primary
    const hasImage = typeof uri === 'string' && uri.trim().length > 0;

    return (
        <View
            style={[
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: hasImage ? undefined : bgColor,
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                },
                style,
            ]}
        >
            {hasImage ? (
                <Image
                    source={{ uri }}
                    style={{ width: size, height: size, borderRadius: size / 2 }}
                />
            ) : (
                <Ionicons name="person" size={iconSize} color={iconColor} />
            )}
        </View>
    );
}
