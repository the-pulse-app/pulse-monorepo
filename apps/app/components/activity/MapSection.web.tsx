import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, colors, spacing, borderRadius } from '../../design-system';
import type { MapSectionProps } from './MapSection.types';

export default function MapSection({
  region,
  staticPreviewUrl,
  formattedAddress,
  onOpenMaps,
}: MapSectionProps) {
  if (!region) return null;

  const [previewError, setPreviewError] = React.useState(false);
  const hasPreview = Boolean(staticPreviewUrl) && !previewError;

  return (
    <View style={styles.mapSection}>
      <Text variant="h2" color="inverse" style={styles.sectionTitle}>
        Ubicación
      </Text>

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onOpenMaps}
        style={styles.mapPreview}
      >
        {hasPreview ? (
          <Image
            source={{ uri: staticPreviewUrl as string }}
            style={styles.mapImage}
            resizeMode="cover"
            onError={() => setPreviewError(true)}
          />
        ) : (
          <View style={styles.mapFallback}>
            <Ionicons
              name="map-outline"
              size={28}
              color={colors.neutral[200]}
            />
            <Text
              variant="label-large"
              color="muted"
              style={styles.mapFallbackText}
            >
              Vista previa no disponible
            </Text>
          </View>
        )}

        <View style={styles.mapOverlay}>
          <Ionicons
            name="navigate-outline"
            size={18}
            color={colors.neutral[0]}
          />
          <Text
            variant="label-large"
            color="inverse"
            style={styles.mapOverlayText}
          >
            Ver en Mapas
          </Text>
        </View>
      </TouchableOpacity>

      {formattedAddress ? (
        <Text variant="label-medium" color="muted" style={styles.mapAddress}>
          {formattedAddress}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  mapSection: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  sectionTitle: {
    marginBottom: spacing[4],
  },
  mapPreview: {
    position: 'relative',
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.neutral[800],
    backgroundColor: colors.neutral[900],
    height: 180,
    width: '100%',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  mapFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  mapFallbackText: {
    textAlign: 'center',
  },
  mapOverlay: {
    position: 'absolute',
    bottom: spacing[3],
    right: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    backgroundColor: colors.overlay.black.medium,
    borderRadius: borderRadius.full,
  },
  mapOverlayText: {
    marginLeft: spacing[2],
  },
  mapAddress: {
    marginTop: spacing[3],
    textAlign: 'center',
  },
});
