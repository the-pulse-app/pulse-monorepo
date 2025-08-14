export const colors = {
    // Primary Brand Colors
    primary: {
        50: '#FFF4E8',
        100: '#FFE6CC',
        200: '#FFD0A3',
        300: '#FFB36E',
        400: '#FF8F33',
        500: '#FB6801', // Main brand color
        600: '#D95700',
        700: '#B34700',
        800: '#8C3800',
        900: '#662900',
    },

    // Secondary Colors
    secondary: {
        50: '#F7F3FF',
        100: '#EDE4FF',
        200: '#D6C4FF',
        300: '#B794F6',
        400: '#9F7AEA',
        500: '#805AD5',
        600: '#6B46C1',
        700: '#553C9A',
        800: '#44337A',
        900: '#322659',
    },

    // Neutral/Gray Scale
    neutral: {
        0: '#FFFFFF',
        50: '#F9FAFB',
        100: '#F3F4F6',
        200: '#E5E7EB',
        300: '#D1D5DB',
        400: '#9CA3AF',
        500: '#6B7280',
        600: '#4B5563',
        700: '#374151',
        800: '#1F2937',
        900: '#111827',
        1000: '#000000',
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

    // Special Colors
    gradient: {
        primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        secondary: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        dark: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },

    // Alpha colors for overlays
    overlay: {
        light: 'rgba(255, 255, 255, 0.9)',
        medium: 'rgba(255, 255, 255, 0.7)',
        dark: 'rgba(0, 0, 0, 0.4)',
        darker: 'rgba(0, 0, 0, 0.6)',
        darkest: 'rgba(0, 0, 0, 0.8)',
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
} as const;

// Color aliases for easier usage
export const brandColors = {
    primary: colors.primary[500],
    secondary: colors.secondary[500],
    success: colors.success[500],
    error: colors.error[500],
    warning: colors.warning[500],
    info: colors.info[500],
    white: colors.neutral[0],
    black: colors.neutral[1000],
    gray: colors.neutral[500],
} as const;
