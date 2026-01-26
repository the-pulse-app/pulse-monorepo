import { Platform } from 'react-native';

// Font families
export const fontFamilies = {
  primary: Platform.select({
    ios: 'Futura Now Headline',
    android: 'Futura Now Headline',
    web: '"Futura Now Headline", system-ui, -apple-system, sans-serif',
    default: 'Futura Now Headline',
  }),
  secondary: Platform.select({
    ios: 'Inter',
    android: 'Inter',
    web: '"Inter", system-ui, -apple-system, sans-serif',
    default: 'Inter',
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
  light: '300', // Light
  regular: '400', // Regular
  medium: '500', // Medium
  semibold: '600', // Semi Bold
  bold: '700', // Bold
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

// Typography scale - predefined text styles based on style guide
export const typography = {
  // Heading text styles - using Futura Now Headline (primary font)
  heading: {
    h0: {
      fontFamily: fontFamilies.primary,
      fontSize: 28, // Heading 0: Bold 32
      fontWeight: fontWeights.bold,
      letterSpacing: letterSpacing.tight,
    },
    h1: {
      fontFamily: fontFamilies.primary,
      fontSize: 24, // Heading 1: Bold 24
      fontWeight: fontWeights.bold,
      lineHeight: 32,
      letterSpacing: letterSpacing.tight,
    },
    h2: {
      fontFamily: fontFamilies.primary,
      fontSize: 18, // Heading 2: Bold 18
      fontWeight: fontWeights.bold,
      lineHeight: 24,
      letterSpacing: letterSpacing.normal,
    },
    h3: {
      fontFamily: fontFamilies.primary,
      fontSize: 16, // Heading 3: Bold 16
      fontWeight: fontWeights.bold,
      lineHeight: 24,
      letterSpacing: letterSpacing.normal,
    },
  },

  // Body text styles - using Inter (secondary font)
  body: {
    body1: {
      fontFamily: fontFamilies.secondary,
      fontSize: 16, // Body 1: Bold 16
      fontWeight: fontWeights.bold,
      lineHeight: 24,
      letterSpacing: letterSpacing.normal,
    },
    body2: {
      fontFamily: fontFamilies.secondary,
      fontSize: 12, // Body 2: Regular 12
      fontWeight: fontWeights.regular,
      lineHeight: 18,
      letterSpacing: letterSpacing.normal,
    },
  },

  // Caption text styles - using Inter (secondary font)
  caption: {
    caption: {
      fontFamily: fontFamilies.secondary,
      fontSize: 10, // Caption: Regular 10
      fontWeight: fontWeights.regular,
      lineHeight: 14,
      letterSpacing: letterSpacing.normal,
    },
  },

  // Button text styles - using Inter (secondary font)
  button: {
    button0: {
      fontFamily: fontFamilies.secondary,
      fontSize: 18, // Button 3: Bold 12
      fontWeight: fontWeights.bold,
      lineHeight: 18,
      letterSpacing: letterSpacing.normal,
    },
    button1: {
      fontFamily: fontFamilies.secondary,
      fontSize: 16, // Button 1: Bold 16
      fontWeight: fontWeights.bold,
      lineHeight: 24,
      letterSpacing: letterSpacing.normal,
    },
    button2: {
      fontFamily: fontFamilies.secondary,
      fontSize: 12, // Button 2: Bold 14
      fontWeight: fontWeights.bold,
      lineHeight: 18,
      letterSpacing: letterSpacing.normal,
    },
  },

  // Additional utility styles for flexibility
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

  // Code/monospace text styles
  code: {
    fontFamily: fontFamilies.mono,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
} as const;
