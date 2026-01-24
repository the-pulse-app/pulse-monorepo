export const colors = {
  // Primary Brand Colors from palette
  primary: {
    50: '#FFFFFF', // White
    100: '#F5F5F5',
    200: '#E0E0E0',
    300: '#C4C4C4', // Light Gray
    400: '#CDDC2A', // Light Yellow-Green
    500: '#D5FF2C', // Bright Yellow-Green (Main brand color)
    600: '#F26922', // Orange
    700: '#D55A1A',
    800: '#B84A15',
    900: '#0C0C0C', // Black
  },

  // Secondary Colors from palette
  secondary: {
    50: '#FFFFFF', // White
    100: '#F0F9FF',
    200: '#E0F2FE',
    300: '#8FDAFF', // Light Blue
    400: '#7BC8F0',
    500: '#5BB8E8',
    600: '#3BA8E0',
    700: '#1B98D8',
    800: '#0A88D0',
    900: '#0C0C0C', // Black
  },

  // Neutral/Gray Scale from palette
  neutral: {
    0: '#FFFFFF', // White
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E5E5E5',
    300: '#D4D4D4', // Light Gray
    400: '#A3A3A3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    1000: '#0A0A0A', // Black
  },

  // Semantic Colors
  success: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },

  error: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },

  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },

  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },

  // Special Colors - Gradients from palette
  gradient: {
    // Light Blue to Light Yellow-Green
    primary: 'linear-gradient(180deg, #8FDAFF 0%, #CDDC2A 100%)',
    // Black to Light Blue
    secondary: 'linear-gradient(180deg, #000000 0%, #8FDAFF 100%)',
    // Light Yellow-Green to White
    tertiary: 'linear-gradient(180deg, #CDDC2A 0%, #FFFFFF 100%)',
    // White to Orange
    quaternary: 'linear-gradient(180deg, #FFFFFF 0%, #F26922 100%)',
    // Light Yellow-Green to Black
    dark: 'linear-gradient(180deg, #CDDC2A 0%, #000000 100%)',
  },

  // Alpha colors for overlays
  overlay: {
    light: 'rgba(255, 255, 255, 0.9)',
    medium: 'rgba(255, 255, 255, 0.7)',
    dark: 'rgba(0, 0, 0, 0.4)',
    darker: 'rgba(0, 0, 0, 0.6)',
    darkest: 'rgba(0, 0, 0, 0.8)',
    white: {
      subtle: 'rgba(255, 255, 255, 0.05)',
      soft: 'rgba(255, 255, 255, 0.1)',
      strong: 'rgba(255, 255, 255, 0.2)',
    },
    black: {
      softer: 'rgba(0, 0, 0, 0.45)',
      soft: 'rgba(0, 0, 0, 0.5)',
      medium: 'rgba(0, 0, 0, 0.65)',
      strong: 'rgba(0, 0, 0, 0.7)',
      stronger: 'rgba(0, 0, 0, 0.75)',
      intense: 'rgba(0, 0, 0, 0.9)',
      solid: 'rgba(0, 0, 0, 0.95)',
    },
  },

  // Background colors
  background: {
    primary: '#FFFFFF',
    secondary: '#F9FAFB',
    tertiary: '#F3F4F6',
    dark: '#111827',
    card: '#FFFFFF',
    modal: 'rgba(0, 0, 0, 0.5)',
  },

  // Text colors
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
    inverse: '#FFFFFF',
  },

  // Border colors
  border: {
    primary: '#E5E7EB',
    secondary: '#D1D5DB',
    tertiary: '#9CA3AF',
  },
} as const;

// Color aliases for easier usage - based on palette
export const brandColors = {
  // Main palette colors
  white: '#FFFFFF',
  lightYellowGreen: '#CDDC2A',
  brightYellowGreen: '#D5FF2C',
  black: '#0C0C0C',
  orange: '#F26922',
  lightBlue: '#8FDAFF',
  lightGray: '#C4C4C4',

  // Semantic aliases
  primary: colors.primary[500], // Bright Yellow-Green
  secondary: colors.secondary[300], // Light Blue
  success: colors.success[500],
  error: colors.error[500],
  warning: colors.warning[500],
  info: colors.info[500],
  gray: colors.neutral[300], // Light Gray
} as const;
