import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Linking,
  Platform,
} from 'react-native';
import type { Region } from 'react-native-maps';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  colors,
  Text,
  spacing,
  shadows,
  borderRadius,
} from '../../design-system';
import { Button } from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import {
  activityControllerFindActivityById,
  getActivityControllerFindActivityByIdQueryKey,
} from '@pulse/api-client/react';
import { useQuery } from '@tanstack/react-query';
import { formatTimeDayMonthLong } from '../../utils';

const { height } = Dimensions.get('window');

export default function ActivityId() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const activityId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { session, showAuthPrompt } = useAuth();

  const { data: activityData, isPending } = useQuery({
    queryKey: getActivityControllerFindActivityByIdQueryKey(activityId),
    queryFn: () => activityControllerFindActivityById(activityId),
  });

  if (isPending || !activityData) {
    return <ActivityDetailsSkeleton />;
  }

  let formattedStartDate = '';
  if (activityData.startDate) {
    try {
      formattedStartDate = formatTimeDayMonthLong(activityData.startDate);
    } catch (error) {
      console.warn('Failed to format activity start date', error);
    }
  }

  const formattedLocation = activityData?.location?.address;

  const eventDetails = [formattedStartDate, formattedLocation]
    .filter(Boolean)
    .join(', ');

  const latitude = activityData.location?.latitude;
  const longitude = activityData.location?.longitude;

  const hasValidCoordinates =
    typeof latitude === 'number' &&
    !Number.isNaN(latitude) &&
    typeof longitude === 'number' &&
    !Number.isNaN(longitude);

  const coordinateLatitude = hasValidCoordinates ? (latitude as number) : null;
  const coordinateLongitude = hasValidCoordinates
    ? (longitude as number)
    : null;

  const mapRegion = React.useMemo<Region | null>(() => {
    if (coordinateLatitude === null || coordinateLongitude === null) {
      return null;
    }

    return {
      latitude: coordinateLatitude,
      longitude: coordinateLongitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }, [coordinateLatitude, coordinateLongitude]);

  const staticMapPreviewUrl = React.useMemo(() => {
    if (coordinateLatitude === null || coordinateLongitude === null) {
      return null;
    }

    const lat = coordinateLatitude.toFixed(6);
    const lon = coordinateLongitude.toFixed(6);
    const params = `center=${lat},${lon}&zoom=15&size=600x300&maptype=mapnik&markers=${lat},${lon},lightblue1`;

    return `https://staticmap.openstreetmap.de/staticmap.php?${params}`;
  }, [coordinateLatitude, coordinateLongitude]);

  const mapsModule = React.useMemo(() => {
    if (Platform.OS === 'web') {
      return null;
    }

    return require('react-native-maps') as typeof import('react-native-maps');
  }, []);

  const MapViewComponent = mapsModule?.default as
    | React.ComponentType<any>
    | undefined;
  const MarkerComponent = mapsModule?.Marker as
    | React.ComponentType<any>
    | undefined;

  const heroImageSource =
    typeof activityData.banner === 'string' && activityData.banner.length > 0
      ? { uri: activityData.banner as string }
      : undefined;

  const hasMapPreviewContent =
    (Platform.OS === 'web' && Boolean(staticMapPreviewUrl)) ||
    (Platform.OS !== 'web' && MapViewComponent && MarkerComponent);

  const handleOpenInMaps = React.useCallback(() => {
    if (
      typeof latitude !== 'number' ||
      Number.isNaN(latitude) ||
      typeof longitude !== 'number' ||
      Number.isNaN(longitude)
    ) {
      return;
    }

    const lat = latitude.toFixed(6);
    const lon = longitude.toFixed(6);
    const labelRaw =
      activityData.location?.address || activityData.title || 'Ubicación';
    const iosLabel = encodeURIComponent(labelRaw);
    const androidLabel = encodeURIComponent(`${lat},${lon} (${labelRaw})`);

    const iosUrl = `maps://app?ll=${lat},${lon}&q=${iosLabel}`;
    const androidUrl = `geo:${lat},${lon}?q=${androidLabel}`;
    const webUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;

    const targetUrl =
      Platform.select({ ios: iosUrl, android: androidUrl, default: webUrl }) ||
      webUrl;

    Linking.openURL(targetUrl).catch(() => {
      Linking.openURL(webUrl).catch((error) => {
        console.warn('Failed to open map URL', error);
      });
    });
  }, [activityData.location?.address, activityData.title, latitude, longitude]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {}} style={styles.headerButton}>
          <Ionicons name="share-outline" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          {heroImageSource ? (
            <Image
              source={heroImageSource}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.heroImage, styles.heroImagePlaceholder]} />
          )}

          {/* Event Info Card Overlay */}
          <View style={styles.eventCard}>
            <View style={styles.eventInfo}>
              <View style={styles.eventLeft}>
                <Text variant="h1" color="inverse">
                  {activityData.title}
                </Text>
                <Text variant="label-medium" color="muted">
                  {eventDetails}
                </Text>
                <Text variant="h2" color="brand">
                  {activityData.sellables && activityData.sellables.length > 0
                    ? `$${activityData.sellables[0].price}`
                    : 'N/A'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Host Information */}
        <View style={styles.hostSection}>
          <View style={styles.hostInfo}>
            <Image
              source={{ uri: (activityData?.organizer.avatar as string) || '' }}
              style={styles.hostProfileImage}
              resizeMode="cover"
            />
            <View style={styles.hostDetails}>
              <Text variant="h2" color="inverse" style={styles.hostName}>
                {activityData?.organizer.name as string}
              </Text>
            </View>
          </View>
          <View style={styles.contactIcons}>
            <TouchableOpacity onPress={() => {}} style={styles.contactButton}>
              <Ionicons
                name="call-outline"
                size={24}
                color={colors.neutral[0]}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {}} style={styles.contactButton}>
              <Ionicons
                name="mail-outline"
                size={24}
                color={colors.neutral[0]}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Event Description */}
        <View style={styles.descriptionSection}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Acerca de este evento
          </Text>
          <Text
            variant="label-large"
            color="inverse"
            style={styles.description}
          >
            {activityData.description || ''}
          </Text>
          <Text variant="label-large" color="inverse" style={styles.includes}>
            {activityData.includedItems || ''}
          </Text>
        </View>

        <View style={styles.bottomSpacing} />

        {mapRegion && hasMapPreviewContent ? (
          <View style={styles.mapSection}>
            <Text variant="h2" color="inverse" style={styles.sectionTitle}>
              Ubicación
            </Text>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={handleOpenInMaps}
              style={styles.mapPreview}
            >
              {Platform.OS === 'web'
                ? staticMapPreviewUrl && (
                    <Image
                      source={{ uri: staticMapPreviewUrl }}
                      style={styles.mapImage}
                      resizeMode="cover"
                    />
                  )
                : MapViewComponent &&
                  MarkerComponent && (
                    <MapViewComponent
                      pointerEvents="none"
                      style={styles.map}
                      initialRegion={mapRegion}
                      liteMode={Platform.OS === 'android'}
                      scrollEnabled={false}
                      zoomEnabled={false}
                      rotateEnabled={false}
                    >
                      <MarkerComponent
                        coordinate={{
                          latitude: mapRegion.latitude,
                          longitude: mapRegion.longitude,
                        }}
                      />
                    </MapViewComponent>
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

            {formattedLocation ? (
              <Text
                variant="label-medium"
                color="muted"
                style={styles.mapAddress}
              >
                {formattedLocation}
              </Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {/* Call to Action Button */}
      <View style={styles.ctaContainer}>
        <Button
          title="COMPRA AHORA"
          onPress={async () => {
            if (!session) {
              showAuthPrompt();
              return;
            }

            // Prepare checkout data
            const formattedDate = new Date(
              activityData.startDate,
            ).toLocaleDateString('es-ES', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });

            const formattedTime = new Date(
              activityData.startDate,
            ).toLocaleTimeString('es-ES', {
              hour: '2-digit',
              minute: '2-digit',
            });

            const checkoutData = {
              activityId: activityData.id,
              activityTitle: activityData.title || 'Sin título',
              activityBanner: activityData.banner || '',
              activityLocation:
                activityData.location?.address || 'Sin ubicación',
              activityDate: formattedDate,
              activityTime: formattedTime,
              sellables:
                activityData.sellables?.map((sellable: any) => ({
                  id: sellable.id,
                  name: sellable.name,
                  description: sellable.description || '',
                  price: sellable.price,
                })) || [],
            };

            // Store checkout data
            await AsyncStorage.setItem(
              'checkoutData',
              JSON.stringify(checkoutData),
            );

            // Navigate to checkout without URL params
            router.push('/checkout');
          }}
          variant="primary"
          size="large"
          style={styles.ctaButton}
        />
      </View>
    </View>
  );
}

function ActivityDetailsSkeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <View style={styles.skeletonHeaderIcon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <View style={styles.skeletonHeaderIcon} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroContainer}>
          <View style={[styles.heroImage, styles.skeleton]} />
          <View style={styles.eventCard}>
            <View style={styles.eventInfo}>
              <View style={styles.eventLeft}>
                <View style={styles.skeletonTitle} />
                <View style={styles.skeletonSubtitle} />
                <View style={styles.skeletonPrice} />
              </View>
            </View>
          </View>
        </View>
        <View style={styles.hostSection}>
          <View style={styles.hostInfo}>
            <View style={[styles.hostProfileImage, styles.skeleton]} />
            <View style={styles.hostDetails}>
              <View style={styles.skeletonHostName} />
              <View style={styles.skeletonPublishedDate} />
            </View>
          </View>
        </View>
        <View style={styles.descriptionSection}>
          <View style={styles.skeletonSectionTitle} />
          <View style={styles.skeletonDescriptionLine1} />
          <View style={styles.skeletonDescriptionLine2} />
        </View>
        <View style={styles.bottomSpacing} />
      </ScrollView>
      <View style={styles.ctaContainer}>
        <View style={[styles.ctaButton, styles.skeletonCTAButton]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
    paddingTop: spacing[14],
    paddingBottom: spacing[20],
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[14],
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerButton: {
    padding: spacing[2],
    backgroundColor: colors.overlay.black.soft,
    borderRadius: borderRadius.full,
    top: 10,
  },
  heroContainer: {
    position: 'relative',
    height: height * 0.5,
  },
  heroImage: {
    width: '100%',
    height: '82%',
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius['3xl'],
  },
  eventCard: {
    position: 'absolute',
    bottom: spacing[12],
    left: spacing[7],
    right: spacing[7],
    backgroundColor: colors.overlay.black.strong,
    borderRadius: 38,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    ...shadows.md,
  },
  eventInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventLeft: {
    flex: 1,
  },
  eventRight: {
    marginLeft: spacing[4],
  },
  locationText: {
    textAlign: 'right',
  },
  hostSection: {
    marginTop: -spacing[8],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[5],
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hostProfileImage: {
    width: spacing[12],
    height: spacing[12],
    borderRadius: borderRadius.full,
    marginRight: spacing[3],
  },
  hostDetails: {
    flex: 1,
  },
  hostName: {
    marginBottom: spacing[1],
  },
  contactIcons: {
    flexDirection: 'row',
    gap: spacing[4],
  },
  contactButton: {
    padding: spacing[2],
  },
  descriptionSection: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  sectionTitle: {
    marginBottom: spacing[4],
  },
  mapSection: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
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
  map: {
    ...StyleSheet.absoluteFillObject,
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
  description: {
    lineHeight: spacing[6],
    marginBottom: spacing[4],
  },
  includes: {},
  bottomSpacing: {
    height: spacing[24],
  },
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
    paddingTop: spacing[4],
    backgroundColor: colors.neutral[1000],
    ...shadows.lg,
  },
  ctaButton: {
    width: '100%',
  },
  skeleton: {
    backgroundColor: colors.neutral[800],
  },
  skeletonHeaderIcon: {
    width: 24,
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 12,
  },
  skeletonTitle: {
    width: '80%',
    height: 32,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonSubtitle: {
    width: '60%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonPrice: {
    width: '40%',
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
  skeletonHostName: {
    width: '70%',
    height: 20,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[1],
  },
  skeletonPublishedDate: {
    width: '50%',
    height: 14,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
  skeletonSectionTitle: {
    width: '60%',
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[4],
  },
  skeletonDescriptionLine1: {
    width: '95%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonDescriptionLine2: {
    width: '90%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonCTAButton: {
    height: 48,
    backgroundColor: colors.neutral[700],
    borderRadius: borderRadius.lg,
  },
});
