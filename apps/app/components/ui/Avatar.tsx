import React from 'react';
import { View, Image, StyleProp, ViewStyle } from 'react-native';
import { Users } from 'lucide-react';

type AvatarProps = {
    uri?: string;
    size?: number;
    style?: StyleProp<ViewStyle>;
};

export function Avatar({ uri, size = 40, style }: AvatarProps) {
    const iconSize = size * 0.5; // mitad del avatar, igual que antes
    const bgColor = '#CDDC2A33'; // equivalente a bg-primary/10, ajusta al color de tu diseño
    const iconColor = '#CDDC2A'; // text-primary

    return (
        <View
            style={[
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: uri ? undefined : bgColor,
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                },
                style,
            ]}
        >
            {uri ? (
                <Image
                    source={{ uri }}
                    style={{ width: size, height: size, borderRadius: size / 2 }}
                />
            ) : (
                <Users width={iconSize} height={iconSize} color={iconColor} />
            )}
        </View>
    );
}
