import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const baseStyle = StyleSheet.create({
    icon: {
        width: 14,
        height: 20,
        maxWidth: 100,
        maxHeight: 100,
        opacity: 10,
    },
}).icon;

const RayIcon = ({ active, style }: { active: boolean; style?: any }) => {
    return (
        <Image
            source={
                active
                    ? require('../../assets/rayoreview_filled.png')
                    : require('../../assets/rayoreview.png')
            }
            style={[baseStyle, style]}
        />
    );
};

export default RayIcon;