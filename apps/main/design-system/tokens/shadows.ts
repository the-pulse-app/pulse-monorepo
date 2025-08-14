import { Platform } from 'react-native';

// Shadow presets for different elevations
export const shadows = {
    none: Platform.select({
        ios: {
            shadowColor: 'transparent',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0,
            shadowRadius: 0,
        },
        android: {
            elevation: 0,
        },
        web: {
            boxShadow: 'none',
        },
        default: {},
    }),

    sm: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
        },
        android: {
            elevation: 2,
        },
        web: {
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        },
        default: {},
    }),

    base: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 3,
        },
        android: {
            elevation: 3,
        },
        web: {
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        },
        default: {},
    }),

    md: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
        },
        android: {
            elevation: 4,
        },
        web: {
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        },
        default: {},
    }),

    lg: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.1,
            shadowRadius: 15,
        },
        android: {
            elevation: 8,
        },
        web: {
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        },
        default: {},
    }),

    xl: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 20 },
            shadowOpacity: 0.15,
            shadowRadius: 25,
        },
        android: {
            elevation: 12,
        },
        web: {
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        },
        default: {},
    }),

    '2xl': Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 25 },
            shadowOpacity: 0.25,
            shadowRadius: 50,
        },
        android: {
            elevation: 16,
        },
        web: {
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        },
        default: {},
    }),
} as const;

// Colored shadows for specific elements
export const coloredShadows = {
    primary: Platform.select({
        ios: {
            shadowColor: '#007AFF',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        android: {
            elevation: 4,
        },
        web: {
            boxShadow: '0 4px 8px 0 rgba(0, 122, 255, 0.3)',
        },
        default: {},
    }),

    secondary: Platform.select({
        ios: {
            shadowColor: '#805AD5',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        android: {
            elevation: 4,
        },
        web: {
            boxShadow: '0 4px 8px 0 rgba(128, 90, 213, 0.3)',
        },
        default: {},
    }),

    success: Platform.select({
        ios: {
            shadowColor: '#22C55E',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        android: {
            elevation: 4,
        },
        web: {
            boxShadow: '0 4px 8px 0 rgba(34, 197, 94, 0.3)',
        },
        default: {},
    }),

    error: Platform.select({
        ios: {
            shadowColor: '#EF4444',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        android: {
            elevation: 4,
        },
        web: {
            boxShadow: '0 4px 8px 0 rgba(239, 68, 68, 0.3)',
        },
        default: {},
    }),
} as const;

// Inner shadows for input elements
export const innerShadows = {
    inset: Platform.select({
        web: {
            boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
        },
        default: {},
    }),

    insetLarge: Platform.select({
        web: {
            boxShadow: 'inset 0 4px 8px 0 rgba(0, 0, 0, 0.1)',
        },
        default: {},
    }),
} as const;
