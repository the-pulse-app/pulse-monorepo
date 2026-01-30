import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, colors, spacing, borderRadius } from '../../design-system';
import type { MapSectionProps } from './MapSection.types';
type Region = import('react-native-maps').Region;

export default function MapSection({
  region,
  formattedAddress,
  onOpenMaps,
}: MapSectionProps) {
  if (!region) return null;

  type MapsModule = typeof import('react-native-maps');
  const mapsModule = React.useMemo<MapsModule | null>(() => {
    try {
      return require('react-native-maps') as MapsModule;
    } catch (error) {
      console.error('Failed to load react-native-maps', error);
      return null;
    }
  }, []);

  if (!mapsModule) return null;

  const MapView = mapsModule.default;
  const Marker = mapsModule.Marker;
  const provider =
    Platform.OS === 'android' || Platform.OS === 'ios'
      ? mapsModule.PROVIDER_GOOGLE
      : undefined;

  const resolvedRegion: Region = {
    latitude: region.latitude,
    longitude: region.longitude,
    latitudeDelta: region.latitudeDelta,
    longitudeDelta: region.longitudeDelta,
  };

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
        <MapView
          pointerEvents="none"
          style={StyleSheet.absoluteFillObject}
          initialRegion={resolvedRegion}
          provider={provider}
          liteMode={Platform.OS === 'android'}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
        >
          <Marker
            coordinate={{
              latitude: resolvedRegion.latitude,
              longitude: resolvedRegion.longitude,
            }}
          />
        </MapView>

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
    justifyContent: 'center',
    alignItems: 'center',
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
