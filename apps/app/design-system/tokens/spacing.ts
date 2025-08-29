// Base spacing unit (4px)
export const baseUnit = 4;

// Spacing scale
export const spacing = {
    0: 0,
    px: 1,
    0.5: baseUnit * 0.5, // 2px
    1: baseUnit * 1,     // 4px
    1.5: baseUnit * 1.5, // 6px
    2: baseUnit * 2,     // 8px
    2.5: baseUnit * 2.5, // 10px
    3: baseUnit * 3,     // 12px
    3.5: baseUnit * 3.5, // 14px
    4: baseUnit * 4,     // 16px
    5: baseUnit * 5,     // 20px
    6: baseUnit * 6,     // 24px
    7: baseUnit * 7,     // 28px
    8: baseUnit * 8,     // 32px
    9: baseUnit * 9,     // 36px
    10: baseUnit * 10,   // 40px
    11: baseUnit * 11,   // 44px
    12: baseUnit * 12,   // 48px
    14: baseUnit * 14,   // 56px
    16: baseUnit * 16,   // 64px
    20: baseUnit * 20,   // 80px
    24: baseUnit * 24,   // 96px
    28: baseUnit * 28,   // 112px
    32: baseUnit * 32,   // 128px
    36: baseUnit * 36,   // 144px
    40: baseUnit * 40,   // 160px
    44: baseUnit * 44,   // 176px
    48: baseUnit * 48,   // 192px
    52: baseUnit * 52,   // 208px
    56: baseUnit * 56,   // 224px
    60: baseUnit * 60,   // 240px
    64: baseUnit * 64,   // 256px
    72: baseUnit * 72,   // 288px
    80: baseUnit * 80,   // 320px
    96: baseUnit * 96,   // 384px
} as const;

// Component-specific spacing
export const componentSpacing = {
    // Container spacing
    container: {
        padding: spacing[4],
        paddingLarge: spacing[6],
        paddingSmall: spacing[2],
    },

    // Section spacing
    section: {
        marginBottom: spacing[8],
        marginBottomLarge: spacing[12],
        marginBottomSmall: spacing[4],
    },

    // Element spacing
    element: {
        marginBottom: spacing[4],
        marginBottomLarge: spacing[6],
        marginBottomSmall: spacing[2],
    },

    // Button spacing
    button: {
        paddingVertical: spacing[3],
        paddingHorizontal: spacing[6],
        paddingVerticalLarge: spacing[4],
        paddingHorizontalLarge: spacing[8],
        paddingVerticalSmall: spacing[2],
        paddingHorizontalSmall: spacing[4],
        gap: spacing[2],
    },

    // Input spacing
    input: {
        paddingVertical: spacing[3],
        paddingHorizontal: spacing[4],
        paddingVerticalLarge: spacing[4],
        paddingHorizontalLarge: spacing[6],
        paddingVerticalSmall: spacing[2],
        paddingHorizontalSmall: spacing[3],
    },

    // Card spacing
    card: {
        padding: spacing[4],
        paddingLarge: spacing[6],
        paddingSmall: spacing[3],
        gap: spacing[4],
    },

    // List spacing
    list: {
        gap: spacing[2],
        gapLarge: spacing[4],
        gapSmall: spacing[1],
    },

    // Grid spacing
    grid: {
        gap: spacing[4],
        gapLarge: spacing[6],
        gapSmall: spacing[2],
    },
} as const;

// Breakpoint-aware spacing (for responsive design)
export const responsiveSpacing = {
    mobile: {
        container: spacing[4],
        section: spacing[6],
        element: spacing[3],
    },
    tablet: {
        container: spacing[6],
        section: spacing[8],
        element: spacing[4],
    },
    desktop: {
        container: spacing[8],
        section: spacing[12],
        element: spacing[6],
    },
} as const;
