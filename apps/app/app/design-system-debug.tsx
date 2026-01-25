import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Switch } from 'react-native';
import {
  Text,
  colors,
  brandColors,
  spacing,
  borderRadius,
  shadows,
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  letterSpacing,
} from '../design-system';

const textVariants: Array<{
  label: string;
  variant:
    | 'h0'
    | 'h1'
    | 'h2'
    | 'body1'
    | 'body2'
    | 'caption'
    | 'button1'
    | 'display-large'
    | 'display-medium'
    | 'display-small'
    | 'label-large'
    | 'label-medium'
    | 'label-small';
}> = [
  { label: 'Display Large', variant: 'display-large' },
  { label: 'Display Medium', variant: 'display-medium' },
  { label: 'Display Small', variant: 'display-small' },
  { label: 'H0', variant: 'h0' },
  { label: 'H1', variant: 'h1' },
  { label: 'H2', variant: 'h2' },
  { label: 'Body 1', variant: 'body1' },
  { label: 'Body 2', variant: 'body2' },
  { label: 'Label Large', variant: 'label-large' },
  { label: 'Label Medium', variant: 'label-medium' },
  { label: 'Label Small', variant: 'label-small' },
  { label: 'Button 1', variant: 'button1' },
  { label: 'Caption', variant: 'caption' },
];

const paletteSections = [
  { title: 'Primary', values: colors.primary },
  { title: 'Secondary', values: colors.secondary },
  { title: 'Neutral', values: colors.neutral },
  { title: 'Success', values: colors.success },
  { title: 'Error', values: colors.error },
  { title: 'Warning', values: colors.warning },
  { title: 'Info', values: colors.info },
  { title: 'Background', values: colors.background },
  { title: 'Text', values: colors.text },
  { title: 'Border', values: colors.border },
  { title: 'Overlay', values: colors.overlay },
  { title: 'Overlay / White', values: colors.overlay.white },
  { title: 'Overlay / Black', values: colors.overlay.black },
  { title: 'Gradients', values: colors.gradient },
  { title: 'Brand Aliases', values: brandColors },
];

const spacingEntries = Object.entries(spacing).sort((a, b) => {
  const parseKey = (key: string) => {
    if (key === 'px') return 1;
    const numeric = Number(key);
    return Number.isNaN(numeric) ? Number.MAX_SAFE_INTEGER : numeric;
  };
  return parseKey(a[0]) - parseKey(b[0]);
});

const renderSwatch = (label: string, value: string) => {
  const isGradient = value.startsWith('linear-gradient');
  return (
    <View key={`${label}-${value}`} style={styles.swatch}>
      <View
        style={[
          styles.swatchPreview,
          isGradient
            ? styles.gradientPlaceholder
            : { backgroundColor: value },
        ]}
      >
        {isGradient ? (
          <Text variant="caption" color="muted">
            gradient
          </Text>
        ) : null}
      </View>
      <Text variant="caption" color="muted" style={styles.swatchLabel}>
        {label}
      </Text>
      <Text variant="caption" color="muted" style={styles.swatchValue}>
        {value}
      </Text>
    </View>
  );
};

export default function DesignSystemDebug() {
  const [useDarkBackground, setUseDarkBackground] = useState(false);

  return (
    <ScrollView
      style={[
        styles.container,
        {
          backgroundColor: useDarkBackground
            ? colors.neutral[1000]
            : colors.neutral[0],
        },
      ]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.section}>
        <Text variant="h1" color="primary" style={styles.sectionTitle}>
          Design System Debug
        </Text>
        <Text variant="body2" color="muted">
          Paleta, tipografias y escala de espacio para revisar inconsistencias.
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text variant="label-medium" color="primary">
              Fondo oscuro
            </Text>
            <Text variant="body2" color="muted">
              colors.neutral[1000]
            </Text>
          </View>
          <Switch
            value={useDarkBackground}
            onValueChange={setUseDarkBackground}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="h2" color="primary" style={styles.sectionTitle}>
          Typography
        </Text>
        <View style={styles.typographyGrid}>
          {textVariants.map((item) => (
            <View key={item.variant} style={styles.typographyCard}>
              <Text variant="caption" color="muted">
                {item.label}
              </Text>
              <Text variant={item.variant} color="primary">
                The quick brown fox
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.tokenList}>
          <Text variant="label-medium" color="primary" style={styles.tokenTitle}>
            Font Families
          </Text>
          {Object.entries(fontFamilies).map(([key, value]) => (
            <Text key={key} variant="body2" color="muted">
              {key}: {String(value)}
            </Text>
          ))}
        </View>

        <View style={styles.tokenList}>
          <Text variant="label-medium" color="primary" style={styles.tokenTitle}>
            Font Sizes
          </Text>
          {Object.entries(fontSizes).map(([key, value]) => (
            <Text key={key} variant="body2" color="muted">
              {key}: {value}px
            </Text>
          ))}
        </View>

        <View style={styles.tokenList}>
          <Text variant="label-medium" color="primary" style={styles.tokenTitle}>
            Font Weights
          </Text>
          {Object.entries(fontWeights).map(([key, value]) => (
            <Text key={key} variant="body2" color="muted">
              {key}: {value}
            </Text>
          ))}
        </View>

        <View style={styles.tokenList}>
          <Text variant="label-medium" color="primary" style={styles.tokenTitle}>
            Line Heights
          </Text>
          {Object.entries(lineHeights).map(([key, value]) => (
            <Text key={key} variant="body2" color="muted">
              {key}: {value}px
            </Text>
          ))}
        </View>

        <View style={styles.tokenList}>
          <Text variant="label-medium" color="primary" style={styles.tokenTitle}>
            Letter Spacing
          </Text>
          {Object.entries(letterSpacing).map(([key, value]) => (
            <Text key={key} variant="body2" color="muted">
              {key}: {value}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="h2" color="primary" style={styles.sectionTitle}>
          Spacing Scale
        </Text>
        <Text variant="body2" color="muted" style={styles.sectionSubtitle}>
          Cada entrada muestra el valor y una barra representativa.
        </Text>
        <View style={styles.spacingList}>
          {spacingEntries.map(([key, value]) => (
            <View key={key} style={styles.spacingRow}>
              <View style={styles.spacingLabel}>
                <Text variant="body2" color="primary">
                  {key}
                </Text>
                <Text variant="caption" color="muted">
                  {value}px
                </Text>
              </View>
              <View style={styles.spacingBarWrap}>
                <View
                  style={[
                    styles.spacingBar,
                    { width: Math.min(Number(value), 280) },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="h2" color="primary" style={styles.sectionTitle}>
          Colors
        </Text>
        {paletteSections.map((section) => (
          <View key={section.title} style={styles.paletteSection}>
            <Text variant="label-large" color="primary">
              {section.title}
            </Text>
            <View style={styles.paletteGrid}>
              {Object.entries(section.values).map(([key, value]) => {
                if (typeof value !== 'string') {
                  return null;
                }
                return renderSwatch(key, value);
              })}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text variant="h2" color="primary" style={styles.sectionTitle}>
          Radii + Shadows
        </Text>
        <View style={styles.radiusGrid}>
          {Object.entries(borderRadius).map(([key, value]) => (
            <View key={key} style={styles.radiusCard}>
              <View
                style={[
                  styles.radiusPreview,
                  { borderRadius: value as number },
                ]}
              />
              <Text variant="caption" color="muted">
                {key}: {value}px
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.shadowGrid}>
          {Object.keys(shadows).map((key) => (
            <View key={key} style={styles.shadowCard}>
              <View style={[styles.shadowPreview, shadows[key as keyof typeof shadows]]} />
              <Text variant="caption" color="muted">
                {key}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing[6],
    paddingBottom: spacing[12],
  },
  section: {
    marginBottom: spacing[10],
  },
  sectionTitle: {
    marginBottom: spacing[2],
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    backgroundColor: colors.neutral[0],
  },
  toggleText: {
    gap: spacing[1],
  },
  sectionSubtitle: {
    marginBottom: spacing[4],
  },
  typographyGrid: {
    gap: spacing[3],
  },
  typographyCard: {
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    backgroundColor: colors.neutral[0],
  },
  tokenList: {
    marginTop: spacing[4],
    gap: spacing[1],
  },
  tokenTitle: {
    marginBottom: spacing[1],
  },
  spacingList: {
    gap: spacing[2],
  },
  spacingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  spacingLabel: {
    width: 60,
  },
  spacingBarWrap: {
    flex: 1,
    height: 16,
    justifyContent: 'center',
  },
  spacingBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary[500],
  },
  paletteSection: {
    marginTop: spacing[4],
  },
  paletteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    marginTop: spacing[3],
  },
  swatch: {
    width: 110,
  },
  swatchPreview: {
    height: 60,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientPlaceholder: {
    backgroundColor: colors.neutral[100],
    borderStyle: 'dashed',
  },
  swatchLabel: {
    marginTop: spacing[1],
  },
  swatchValue: {
    marginTop: spacing[0.5],
  },
  radiusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  radiusCard: {
    width: 120,
    alignItems: 'center',
    gap: spacing[1],
  },
  radiusPreview: {
    width: 80,
    height: 50,
    backgroundColor: colors.neutral[100],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  shadowGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    marginTop: spacing[4],
  },
  shadowCard: {
    width: 120,
    alignItems: 'center',
    gap: spacing[1],
  },
  shadowPreview: {
    width: 80,
    height: 50,
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
});
