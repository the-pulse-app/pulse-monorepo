# Pulse Design System

A comprehensive design system for the Pulse application, providing consistent design tokens, components, and theming across web and mobile platforms.

## 🎨 Overview

The Pulse Design System is built with React Native and provides cross-platform consistency between web and mobile applications. It includes design tokens for colors, typography, spacing, shadows, borders, and animations.

## 📁 Structure

```
design-system/
├── tokens/              # Design tokens
│   ├── colors.ts       # Color palette and semantic colors
│   ├── typography.ts   # Font families, sizes, and text styles
│   ├── spacing.ts      # Spacing scale and component spacing
│   ├── shadows.ts      # Shadow presets for different elevations
│   ├── borders.ts      # Border widths, radius, and styles
│   ├── animations.ts   # Animation durations, easing, and presets
│   └── index.ts        # Combined exports
├── themes/             # Theme configurations
│   └── default.ts      # Default theme combining all tokens
├── components/         # Styled components
│   └── Text.tsx        # Themed text component
├── ThemeProvider.tsx   # Theme context and provider
├── index.ts           # Main exports
└── README.md          # This documentation
```

## 🚀 Getting Started

### 1. Wrap your app with ThemeProvider

```tsx
import { ThemeProvider } from "./design-system";

export default function App() {
  return <ThemeProvider>{/* Your app content */}</ThemeProvider>;
}
```

### 2. Use the useTheme hook in your components

```tsx
import { useTheme } from "./design-system";

function MyComponent() {
  const theme = useTheme();

  return (
    <View
      style={{
        backgroundColor: theme.colors.primary[500],
        padding: theme.spacing[4],
        borderRadius: theme.borderRadius.lg,
      }}
    >
      {/* Component content */}
    </View>
  );
}
```

## 🎨 Design Tokens

### Colors

Our color system includes primary brand colors, semantic colors, and neutral grays:

```tsx
// Primary brand colors
theme.colors.primary[500]; // Main brand blue: #007AFF
theme.brandColors.primary; // Alias for primary[500]

// Semantic colors
theme.colors.success[500]; // Success green: #22C55E
theme.colors.error[500]; // Error red: #EF4444
theme.colors.warning[500]; // Warning orange: #F59E0B

// Neutral grays
theme.colors.neutral[0]; // White: #FFFFFF
theme.colors.neutral[900]; // Near black: #111827
```

### Typography

Typography scale with semantic naming:

```tsx
// Display text (largest)
theme.typography.display.large; // 60px, bold
theme.typography.display.medium; // 48px, bold
theme.typography.display.small; // 36px, bold

// Headings
theme.typography.heading.h1; // 30px, bold
theme.typography.heading.h2; // 24px, bold
// ... h3, h4, h5, h6

// Body text
theme.typography.body.large; // 18px, regular
theme.typography.body.medium; // 16px, regular
theme.typography.body.small; // 14px, regular

// Labels and captions
theme.typography.label.medium; // 14px, medium
theme.typography.caption.medium; // 12px, regular
```

### Spacing

8-point grid system for consistent spacing:

```tsx
theme.spacing[1]; // 4px
theme.spacing[2]; // 8px
theme.spacing[4]; // 16px
theme.spacing[8]; // 32px
theme.spacing[16]; // 64px

// Component-specific spacing
theme.componentSpacing.button.paddingVertical; // 12px
theme.componentSpacing.button.paddingHorizontal; // 24px
theme.componentSpacing.card.padding; // 16px
```

### Shadows

Platform-specific shadow presets:

```tsx
theme.shadows.sm; // Small shadow
theme.shadows.base; // Default shadow
theme.shadows.lg; // Large shadow
theme.shadows.xl; // Extra large shadow

// Colored shadows
theme.coloredShadows.primary; // Blue shadow for primary buttons
```

## 🧩 Components

### Text Component

Themed text component with semantic variants:

```tsx
import Text from './design-system/components/Text';

<Text variant="h1" color="primary">Heading</Text>
<Text variant="body-medium" color="secondary">Body text</Text>
<Text variant="caption-small" color="muted">Caption</Text>
```

**Available variants:**

- Display: `display-large`, `display-medium`, `display-small`
- Headings: `h1`, `h2`, `h3`, `h4`, `h5`, `h6`
- Body: `body-large`, `body-medium`, `body-small`
- Labels: `label-large`, `label-medium`, `label-small`
- Captions: `caption-large`, `caption-medium`
- Buttons: `button-large`, `button-medium`, `button-small`

**Available colors:**

- `primary`, `secondary`, `muted`, `inverse`, `error`, `success`, `warning`

### Button Component

Enhanced button component with theme support:

```tsx
import Button from "./components/ui/Button";

<Button
  title="Primary Button"
  variant="primary"
  size="medium"
  onPress={() => {}}
/>;
```

**Variants:** `primary`, `secondary`, `outline`, `ghost`
**Sizes:** `small`, `medium`, `large`

## 🎨 Theme Structure

The theme object provides organized access to all design tokens:

```tsx
const theme = {
  // Design tokens
  colors: {
    /* color palette */
  },
  typography: {
    /* text styles */
  },
  spacing: {
    /* spacing scale */
  },
  shadows: {
    /* shadow presets */
  },
  borderRadius: {
    /* border radius scale */
  },

  // Component themes
  components: {
    button: { variants: {}, sizes: {} },
    input: { base: {}, focused: {}, error: {} },
    card: { base: {}, elevated: {} },
    text: { primary: {}, secondary: {}, muted: {} },
  },

  // Utility values
  breakpoints: { mobile: 0, tablet: 768, desktop: 1024 },
  zIndex: { modal: 1400, overlay: 1300, dropdown: 1000 },
};
```

## 🔧 Customization

### Creating Custom Themes

You can create custom themes by extending the default theme:

```tsx
import defaultTheme from "./design-system/themes/default";

const customTheme = {
  ...defaultTheme,
  colors: {
    ...defaultTheme.colors,
    primary: {
      ...defaultTheme.colors.primary,
      500: "#FF6B6B", // Custom primary color
    },
  },
};

<ThemeProvider theme={customTheme}>
  <App />
</ThemeProvider>;
```

### Adding New Components

When creating new components, use the theme for consistency:

```tsx
function CustomCard({ children }) {
  const theme = useTheme();

  return (
    <View
      style={{
        backgroundColor: theme.components.card.base.backgroundColor,
        padding: theme.componentSpacing.card.padding,
        borderRadius: theme.componentBorders.card.radius,
        ...theme.shadows.base,
      }}
    >
      {children}
    </View>
  );
}
```

## 📱 Platform Considerations

The design system automatically handles platform differences:

- **Shadows**: Uses appropriate shadow properties for iOS, Android, and Web
- **Typography**: Platform-specific font families (SF Pro on iOS, Roboto on Android, system fonts on Web)
- **Spacing**: Consistent across all platforms using logical pixels

## 🎯 Best Practices

1. **Always use theme values** instead of hardcoded values
2. **Use semantic color names** (e.g., `primary`, `error`) instead of specific colors
3. **Prefer component spacing tokens** for common spacing patterns
4. **Use the Text component** for all text to ensure consistency
5. **Test across platforms** to ensure proper rendering

## 🚀 Future Enhancements

- Dark mode support with theme switching
- Additional component themes (Modal, Input, etc.)
- Animation system integration
- Responsive breakpoint utilities
- Theme documentation generator

---

For questions or contributions to the design system, please refer to the project documentation or reach out to the design team.
