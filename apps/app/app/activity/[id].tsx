import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Linking,
  Platform,
  Modal,
  Pressable,
} from 'react-native';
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
import MapSection from '../../components/activity/MapSection';
import type { MapRegion } from '../../components/activity/MapSection.types';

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

  // Memoized computations that need to be called on every render
  const formattedStartDate = React.useMemo(() => {
    if (!activityData?.startDate) return '';
    try {
      return formatTimeDayMonthLong(activityData.startDate);
    } catch (error) {
      console.warn('Failed to format activity start date', error);
      return '';
    }
  }, [activityData?.startDate]);

  const formattedLocation = React.useMemo(() => {
    return activityData?.locationName || activityData?.location?.address || '';
  }, [activityData?.locationName, activityData?.location?.address]);

  const eventDetails = React.useMemo(() => {
    return [formattedStartDate, formattedLocation].filter(Boolean).join(', ');
  }, [formattedStartDate, formattedLocation]);

  const coordinateData = React.useMemo(() => {
    const latitude = activityData?.location?.latitude;
    const longitude = activityData?.location?.longitude;

    const hasValidCoordinates =
      typeof latitude === 'number' &&
      !Number.isNaN(latitude) &&
      typeof longitude === 'number' &&
      !Number.isNaN(longitude);

    return {
      latitude: hasValidCoordinates ? (latitude as number) : null,
      longitude: hasValidCoordinates ? (longitude as number) : null,
      hasValidCoordinates,
    };
  }, [activityData?.location?.latitude, activityData?.location?.longitude]);

  const mapRegion = React.useMemo<MapRegion | null>(() => {
    if (coordinateData.latitude === null || coordinateData.longitude === null) {
      return null;
    }

    return {
      latitude: coordinateData.latitude,
      longitude: coordinateData.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }, [coordinateData.latitude, coordinateData.longitude]);

  const staticMapPreviewUrl = React.useMemo(() => {
    if (coordinateData.latitude === null || coordinateData.longitude === null) {
      return null;
    }

    const lat = coordinateData.latitude.toFixed(6);
    const lon = coordinateData.longitude.toFixed(6);
    const params = `center=${lat},${lon}&zoom=15&size=600x300&maptype=mapnik&markers=${lat},${lon},lightblue1`;

    return `https://staticmap.openstreetmap.de/staticmap.php?${params}`;
  }, [coordinateData.latitude, coordinateData.longitude]);

  const heroImageSource = React.useMemo(() => {
    return typeof activityData?.banner === 'string' &&
      activityData.banner.length > 0
      ? { uri: activityData.banner as string }
      : undefined;
  }, [activityData?.banner]);

  const handleOpenInMaps = React.useCallback(() => {
    if (
      !coordinateData.hasValidCoordinates ||
      coordinateData.latitude === null ||
      coordinateData.longitude === null
    ) {
      return;
    }

    const lat = coordinateData.latitude.toFixed(6);
    const lon = coordinateData.longitude.toFixed(6);
    const labelRaw = formattedLocation || activityData?.title || 'Ubicación';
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
  }, [
    coordinateData.hasValidCoordinates,
    coordinateData.latitude,
    coordinateData.longitude,
    formattedLocation,
    activityData?.title,
  ]);

  if (isPending || !activityData) {
    return <ActivityDetailsSkeleton />;
  }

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
            {activityData?.organizer.avatar && (
              <Image
                source={{ uri: activityData.organizer.avatar as string }}
                style={styles.hostProfileImage}
                resizeMode="cover"
              />
            )}
            <View
              style={[
                styles.hostDetails,
                !activityData?.organizer.avatar && styles.hostDetailsNoAvatar,
              ]}
            >
              <Text variant="h2" color="inverse" style={styles.hostName}>
                {activityData?.organizer.name as string}
              </Text>
            </View>
          </View>
          <ContactActions organizer={activityData.organizer} />
        </View>

        {/* Event Description */}
        <View style={styles.descriptionSection}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Acerca de este evento
          </Text>
          {activityData.description && (
            <Text
              variant="label-large"
              color="inverse"
              style={styles.description}
            >
              {activityData.description || ''}
            </Text>
          )}
          {activityData.includedItems && (
            <Text variant="label-large" color="inverse" style={styles.includes}>
              {activityData.includedItems || ''}
            </Text>
          )}
        </View>

        <MapSection
          region={mapRegion}
          staticPreviewUrl={staticMapPreviewUrl}
          formattedAddress={activityData?.location?.address}
          onOpenMaps={handleOpenInMaps}
        />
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
              sellables: activityData.sellables || [],
              schedules: activityData.schedules || [],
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

interface ContactAction {
  icon: string;
  label: string;
  onPress: () => void;
}

interface ContactActionsProps {
  organizer: {
    phone?: string;
    contactEmail?: string;
    website?: string;
    socialLinks?: Record<string, string>;
  };
}

function ContactActions({ organizer }: ContactActionsProps) {
  const [showPopover, setShowPopover] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({
    top: 0,
    right: 0,
  });
  const moreButtonRef = useRef<TouchableOpacity>(null);

  const contactActions: ContactAction[] = React.useMemo(() => {
    const actions: ContactAction[] = [];

    if (organizer.phone) {
      actions.push({
        icon: 'call-outline',
        label: 'Llamar',
        onPress: () => {
          const phoneUrl = `tel:${organizer.phone}`;
          Linking.openURL(phoneUrl).catch((error) => {
            console.warn('Failed to open phone URL', error);
          });
        },
      });
    }

    if (organizer.socialLinks?.instagram) {
      actions.push({
        icon: 'logo-instagram',
        label: 'Instagram',
        onPress: () => {
          Linking.openURL(organizer.socialLinks.instagram).catch((error) => {
            console.warn('Failed to open Instagram URL', error);
          });
        },
      });
    }

    if (organizer.contactEmail) {
      actions.push({
        icon: 'mail-outline',
        label: 'Email',
        onPress: () => {
          const emailUrl = `mailto:${organizer.contactEmail}`;
          Linking.openURL(emailUrl).catch((error) => {
            console.warn('Failed to open email URL', error);
          });
        },
      });
    }

    if (organizer.socialLinks?.facebook) {
      actions.push({
        icon: 'logo-facebook',
        label: 'Facebook',
        onPress: () => {
          Linking.openURL(organizer.socialLinks.facebook).catch((error) => {
            console.warn('Failed to open Facebook URL', error);
          });
        },
      });
    }

    if (organizer.socialLinks?.twitter) {
      actions.push({
        icon: 'logo-twitter',
        label: 'Twitter',
        onPress: () => {
          Linking.openURL(organizer.socialLinks.twitter).catch((error) => {
            console.warn('Failed to open Twitter URL', error);
          });
        },
      });
    }

    if (organizer.website) {
      actions.push({
        icon: 'globe-outline',
        label: 'Sitio Web',
        onPress: () => {
          Linking.openURL(organizer.website).catch((error) => {
            console.warn('Failed to open website URL', error);
          });
        },
      });
    }

    return actions;
  }, [organizer]);

  const primaryActions = contactActions.slice(0, 2);
  const remainingActions = contactActions.slice(2);

  const handleMorePress = useCallback(() => {
    if (remainingActions.length > 0 && moreButtonRef.current) {
      moreButtonRef.current.measure((fx, fy, width, height, px, py) => {
        const screenWidth = Dimensions.get('window').width;

        // Position the popover to appear above the button, aligned to the right
        setPopoverPosition({
          top: py - (remainingActions.length * 56 + 24), // Adjust based on items count
          right: screenWidth - (px + width),
        });
        setShowPopover(true);
      });
    }
  }, [remainingActions.length]);

  const handlePopoverClose = () => {
    setShowPopover(false);
  };

  return (
    <View style={styles.contactIcons}>
      {primaryActions.map((action, index) => (
        <TouchableOpacity
          key={index}
          onPress={action.onPress}
          style={styles.contactButton}
        >
          <Ionicons
            name={action.icon as any}
            size={24}
            color={colors.neutral[0]}
          />
        </TouchableOpacity>
      ))}

      {remainingActions.length > 0 && (
        <TouchableOpacity
          ref={moreButtonRef}
          onPress={handleMorePress}
          style={styles.contactButton}
        >
          <Ionicons
            name="ellipsis-horizontal"
            size={24}
            color={colors.neutral[0]}
          />
        </TouchableOpacity>
      )}

      <Modal
        visible={showPopover}
        transparent={true}
        animationType="fade"
        onRequestClose={handlePopoverClose}
      >
        <Pressable style={styles.popoverOverlay} onPress={handlePopoverClose}>
          <View
            style={[
              styles.popover,
              {
                position: 'absolute',
                top: popoverPosition.top,
                right: popoverPosition.right,
              },
            ]}
          >
            {remainingActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => {
                  action.onPress();
                  handlePopoverClose();
                }}
                style={[
                  styles.popoverItem,
                  index === remainingActions.length - 1 &&
                    styles.popoverItemLast,
                ]}
              >
                <Ionicons
                  name={action.icon as any}
                  size={20}
                  color={colors.neutral[0]}
                  style={styles.popoverIcon}
                />
                <Text variant="label-medium" color="inverse">
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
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
  heroImagePlaceholder: {
    backgroundColor: colors.neutral[900],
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
  hostDetailsNoAvatar: {
    marginLeft: 0,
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
  description: {
    lineHeight: spacing[6],
    marginBottom: spacing[2],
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
  popoverOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  popover: {
    backgroundColor: colors.neutral[800],
    borderRadius: borderRadius.lg,
    paddingVertical: spacing[2],
    minWidth: 160,
    ...shadows.lg,
    borderWidth: 1,
    borderColor: colors.neutral[700],
  },
  popoverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[700],
  },
  popoverItemLast: {
    borderBottomWidth: 0,
  },
  popoverIcon: {
    marginRight: spacing[3],
  },
});
