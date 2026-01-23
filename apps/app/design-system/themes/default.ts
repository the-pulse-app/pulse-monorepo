import { colors, brandColors } from '../tokens/colors';
import { typography, fontFamilies, fontWeights, fontSizes, lineHeights } from '../tokens/typography';
import { spacing, componentSpacing } from '../tokens/spacing';
import { shadows, coloredShadows } from '../tokens/shadows';
import { borderRadius, borderWidths, borders, componentBorders } from '../tokens/borders';
import { durations, easings, animations, transitions } from '../tokens/animations';

// Default theme combining all design tokens
const theme = {
    // Colors
    colors,
    brandColors,

    // Typography
    typography,
    fontFamilies,
    fontWeights,
    fontSizes,
    lineHeights,

    // Spacing
    spacing,
    componentSpacing,

    // Shadows
    shadows,
    coloredShadows,

    // Borders
    borderRadius,
    borderWidths,
    borders,
    componentBorders,

    // Animations
    durations,
    easings,
    animations,
    transitions,

    // Component-specific theme configurations
    components: {
        // Button theme
        button: {
            variants: {
                primary: {
                    backgroundColor: colors.primary[500],
                    color: colors.neutral[0],
                    borderColor: colors.primary[500],
                    shadow: coloredShadows.primary,
                    ...componentBorders.button,
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
                secondary: {
                    backgroundColor: 'transparent',
                    color: colors.neutral[0],
                    borderColor: colors.neutral[0],
                    borderWidth: borderWidths[2],
                    ...componentBorders.button,
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
                outline: {
                    backgroundColor: 'transparent',
                    color: colors.primary[500],
                    borderColor: colors.primary[500],
                    borderWidth: borderWidths[1],
                    ...componentBorders.button,
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
                inverted: {
                    backgroundColor: colors.neutral[0],
                    color: colors.neutral[1000],
                    borderColor: 'transparent',
                    borderWidth: borderWidths[0],
                    ...componentBorders.button,
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
                invertedOutline: {
                    backgroundColor: 'transparent',
                    color: colors.neutral[1000],
                    borderColor: colors.neutral[300],
                    borderWidth: borderWidths[1],
                    ...componentBorders.button,
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
                ghost: {
                    backgroundColor: "transparent",
                    color: colors.neutral[900],
                    borderColor: 'transparent',
                    ...componentBorders.button,
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
                transparent: {
                    backgroundColor: 'transparent',
                    color: colors.neutral[0],
                    borderColor: 'transparent',
                    borderWidth: borderWidths[0],
                    ...componentBorders.button,
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
            },
            sizes: {
                small: {
                    ...componentSpacing.button,
                    paddingVertical: componentSpacing.button.paddingVerticalSmall,
                    paddingHorizontal: componentSpacing.button.paddingHorizontalSmall,
                    ...typography.button.button1,
                },
                medium: {
                    ...componentSpacing.button,
                    ...typography.button.button1,
                },
                large: {
                    ...componentSpacing.button,
                    paddingVertical: componentSpacing.button.paddingVerticalLarge,
                    paddingHorizontal: componentSpacing.button.paddingHorizontalLarge,
                    ...typography.button.button1,
                },
            },
        },

        // Input theme
        input: {
            base: {
                backgroundColor: colors.background.primary,
                borderColor: colors.neutral[300],
                color: colors.neutral[800],
                placeholderColor: colors.neutral[500],
                ...componentBorders.input,
                ...componentSpacing.input,
                ...typography.body.medium,
            },
            focused: {
                borderColor: colors.primary[500],
                shadow: coloredShadows.primary,
            },
            error: {
                borderColor: colors.error[500],
                color: colors.error[700],
            },
            disabled: {
                backgroundColor: colors.neutral[100],
                borderColor: colors.neutral[200],
                color: colors.neutral[400],
            },
        },

        // Card theme
        card: {
            base: {
                backgroundColor: colors.background.card,
                borderColor: colors.neutral[200],
                shadow: shadows.base,
                ...componentBorders.card,
                ...componentSpacing.card,
            },
            elevated: {
                backgroundColor: colors.background.card,
                borderColor: 'transparent',
                shadow: shadows.lg,
                ...componentBorders.card,
                ...componentSpacing.card,
            },
        },

        // Text theme
        text: {
            primary: {
                color: colors.neutral[900],
            },
            secondary: {
                color: colors.neutral[600],
            },
            muted: {
                color: colors.neutral[300],
            },
            inverse: {
                color: colors.neutral[0],
            },
            brand: {
                color: colors.primary[500],
            },
            error: {
                color: colors.error[600],
            },
            success: {
                color: colors.success[600],
            },
            warning: {
                color: colors.warning[600],
            },
        },

        // Background theme
        background: {
            primary: colors.background.primary,
            secondary: colors.background.secondary,
            tertiary: colors.background.tertiary,
            dark: colors.background.dark,
            overlay: colors.overlay.dark,
        },
    },

    // Breakpoints for responsive design
    breakpoints: {
        mobile: 0,
        tablet: 768,
        desktop: 1024,
        wide: 1280,
    },

    // Z-index scale
    zIndex: {
        hide: -1,
        auto: 'auto',
        base: 0,
        docked: 10,
        dropdown: 1000,
        sticky: 1100,
        banner: 1200,
        overlay: 1300,
        modal: 1400,
        popover: 1500,
        skipLink: 1600,
        toast: 1700,
        tooltip: 1800,
    },
} as const;

export default theme;
