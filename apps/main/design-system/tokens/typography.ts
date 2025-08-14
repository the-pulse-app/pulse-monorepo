import { Platform } from 'react-native';

// Font families
export const fontFamilies = {
    primary: Platform.select({
        ios: 'Helvetica Neue',
        android: 'sans-serif',
        web: 'system-ui',
        default: 'sans-serif',
    }),
    secondary: Platform.select({
        ios: 'Helvetica Neue',
        android: 'sans-serif',
        web: 'system-ui',
        default: 'sans-serif',
    }),
    mono: Platform.select({
        ios: 'Menlo',
        android: 'monospace',
        web: 'ui-monospace',
        default: 'monospace',
    }),
} as const;

// Font weights
export const fontWeights = {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
} as const;

// Font sizes
export const fontSizes = {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
    '7xl': 72,
    '8xl': 96,
    '9xl': 128,
} as const;

// Line heights
export const lineHeights = {
    none: 24,
    tight: 24,
    snug: 24,
    normal: 24,
    relaxed: 24,
    loose: 24,
} as const;

// Letter spacing
export const letterSpacing = {
    tighter: -0.02,
    tight: -0.01,
    normal: 0,
    wide: 0.01,
    wider: 0.02,
    widest: 0.02,
} as const;

// Typography scale - predefined text styles
export const typography = {
    // Display text styles
    display: {
        large: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes['6xl'],
            fontWeight: fontWeights.bold,
            lineHeight: lineHeights.tight,
            letterSpacing: letterSpacing.tight,
        },
        medium: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes['5xl'],
            fontWeight: fontWeights.bold,
            lineHeight: lineHeights.tight,
            letterSpacing: letterSpacing.tight,
        },
        small: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes['4xl'],
            fontWeight: fontWeights.bold,
            lineHeight: lineHeights.snug,
            letterSpacing: letterSpacing.normal,
        },
    },

    // Heading text styles
    heading: {
        h1: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes['3xl'],
            fontWeight: fontWeights.bold,
            lineHeight: lineHeights.snug,
            letterSpacing: letterSpacing.tight,
        },
        h2: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes['2xl'],
            fontWeight: fontWeights.bold,
            lineHeight: lineHeights.snug,
            letterSpacing: letterSpacing.normal,
        },
        h3: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes.xl,
            fontWeight: fontWeights.semibold,
            lineHeight: lineHeights.snug,
            letterSpacing: letterSpacing.normal,
        },
        h4: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes.lg,
            fontWeight: fontWeights.semibold,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
        h5: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes.base,
            fontWeight: fontWeights.semibold,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
        h6: {
            fontFamily: fontFamilies.primary,
            fontSize: fontSizes.sm,
            fontWeight: fontWeights.semibold,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.wide,
        },
    },

    // Body text styles
    body: {
        large: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.lg,
            fontWeight: fontWeights.regular,
            lineHeight: lineHeights.relaxed,
            letterSpacing: letterSpacing.normal,
        },
        medium: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.base,
            fontWeight: fontWeights.regular,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
        small: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.sm,
            fontWeight: fontWeights.regular,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
    },

    // Label text styles
    label: {
        large: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.base,
            fontWeight: fontWeights.medium,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
        medium: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.sm,
            fontWeight: fontWeights.medium,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
        small: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.xs,
            fontWeight: fontWeights.medium,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.wide,
        },
    },

    // Caption text styles
    caption: {
        large: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.sm,
            fontWeight: fontWeights.regular,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
        medium: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.xs,
            fontWeight: fontWeights.regular,
            lineHeight: lineHeights.normal,
            letterSpacing: letterSpacing.normal,
        },
    },

    // Button text styles
    button: {
        large: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.lg,
            fontWeight: fontWeights.semibold,
            lineHeight: lineHeights.none,
            letterSpacing: letterSpacing.normal,
        },
        medium: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.base,
            fontWeight: fontWeights.semibold,
            lineHeight: lineHeights.none,
            letterSpacing: letterSpacing.normal,
        },
        small: {
            fontFamily: fontFamilies.secondary,
            fontSize: fontSizes.sm,
            fontWeight: fontWeights.semibold,
            lineHeight: lineHeights.none,
            letterSpacing: letterSpacing.normal,
        },
    },

    // Code/monospace text styles
    code: {
        fontFamily: fontFamilies.mono,
        fontSize: fontSizes.sm,
        fontWeight: fontWeights.regular,
        lineHeight: lineHeights.normal,
        letterSpacing: letterSpacing.normal,
    },
} as const;
