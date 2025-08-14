// Border widths
export const borderWidths = {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    8: 8,
} as const;

// Border radius
export const borderRadius = {
    none: 0,
    sm: 2,
    base: 4,
    md: 6,
    lg: 8,
    xl: 12,
    '2xl': 16,
    '3xl': 24,
    full: 9999,
} as const;

// Border styles
export const borderStyles = {
    solid: 'solid',
    dashed: 'dashed',
    dotted: 'dotted',
} as const;

// Component-specific border configurations
export const componentBorders = {
    button: {
        width: borderWidths[2],
        borderRadius: borderRadius['md'],
        style: borderStyles.solid,
    },

    input: {
        width: borderWidths[1],
        radius: borderRadius.lg,
        style: borderStyles.solid,
    },

    card: {
        width: borderWidths[1],
        radius: borderRadius.xl,
        style: borderStyles.solid,
    },

    modal: {
        width: borderWidths[0],
        radius: borderRadius['2xl'],
        style: borderStyles.solid,
    },

    avatar: {
        width: borderWidths[2],
        radius: borderRadius.full,
        style: borderStyles.solid,
    },

    divider: {
        width: borderWidths[1],
        radius: borderRadius.none,
        style: borderStyles.solid,
    },
} as const;

// Border combinations for common use cases
export const borders = {
    // Light borders
    light: {
        borderWidth: borderWidths[1],
        borderStyle: borderStyles.solid,
        borderColor: '#E5E7EB', // neutral-200
    },

    // Medium borders
    medium: {
        borderWidth: borderWidths[1],
        borderStyle: borderStyles.solid,
        borderColor: '#D1D5DB', // neutral-300
    },

    // Dark borders
    dark: {
        borderWidth: borderWidths[1],
        borderStyle: borderStyles.solid,
        borderColor: '#6B7280', // neutral-500
    },

    // Primary borders
    primary: {
        borderWidth: borderWidths[2],
        borderStyle: borderStyles.solid,
        borderColor: '#007AFF', // primary-500
    },

    // Error borders
    error: {
        borderWidth: borderWidths[1],
        borderStyle: borderStyles.solid,
        borderColor: '#EF4444', // error-500
    },

    // Success borders
    success: {
        borderWidth: borderWidths[1],
        borderStyle: borderStyles.solid,
        borderColor: '#22C55E', // success-500
    },

    // Warning borders
    warning: {
        borderWidth: borderWidths[1],
        borderStyle: borderStyles.solid,
        borderColor: '#F59E0B', // warning-500
    },

    // Transparent borders (for spacing without visual border)
    transparent: {
        borderWidth: borderWidths[1],
        borderStyle: borderStyles.solid,
        borderColor: 'transparent',
    },
} as const;
