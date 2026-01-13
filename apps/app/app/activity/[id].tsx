import React, { useState, useRef, useCallback, useEffect } from 'react';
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
  Animated,
  BackHandler,
  Share,
  LayoutAnimation, UIManager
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
import { InfoBox } from '../../components/ui/InfoBox';
import MapSection from '../../components/activity/MapSection';
import type { MapRegion } from '../../components/activity/MapSection.types';
import { useAuth } from '../../contexts/AuthContext';
import {
  activityControllerFindActivityById,
  getActivityControllerFindActivityByIdQueryKey,
} from '@pulse/api-client/react';
import { useQuery } from '@tanstack/react-query';
import { formatTimeDayMonthLong } from '../../utils';

const MOCK_REVIEWS = [
  {
    rating: 5,
    comment: 'Excelente experiencia, súper bien organizada',
    userName: 'martina',
    createdAt: '2026-01-04T19:20:19.348Z',
    media: 'rayoreview.png'
  },
  {
    rating: 4,
    comment: 'Excelente experiencia, súper bien organizada',
    userName: 'martina',
    createdAt: '2026-01-03T19:20:19.348Z',
  },
  {
    rating: 3,
    comment: 'Excelente experiencia, súper bien organizada',
    userName: 'martina',
    createdAt: '2026-01-02T19:20:19.348Z',
  },
  {
    rating: 2,
    comment: 'Excelente experiencia, súper bien organizada',
    userName: 'martina',
    createdAt: '2026-01-13T00:10:19.348Z',
  },
];

// habilitar LayoutAnimation en Android

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { height } = Dimensions.get('window');

const getReviewLink = (activityId: string) => `/review/${activityId}`;

// funcion para calcular tiempo transcurrido
function getTimeAgo(dateString: string) {
  const now = new Date();
  const date = new Date(dateString);

  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 24) {
    return `hace ${diffHours}h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `hace ${diffDays}d`;
}

function SkeletonBox({ width, height, style }: { width: string | number; height: number; style?: any }) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          backgroundColor: colors.neutral[600],
          borderRadius: 4,
          opacity,
        },
        style,
      ]}
    />
  );
}

// componente para mostrar cada review

const REVIEW_MEDIA_MAP: Record<string, any> = { //>>>>>>>>>>>>>>>>> ELIMINAR ESTO DESPUES DE TESTEAR <<<<<<<<<<<<<<<<
  'rayoreview.png': require('../../assets/rayoreview.png'),
};

function ReviewCard({
  userName,
  rating,
  comment,
  createdAt,
  media,
}: {
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  media?: string;
}) {
  const timeAgo = getTimeAgo(createdAt);

  return (
    <View style={reviewStyles.card}>
      <View style={reviewStyles.header}>
        <View style={reviewStyles.avatar}>
          {media ? (
            <Image
              source={{ uri: media }}
              style={reviewStyles.avatarImage}
            />
          ) : (
            <Ionicons name="person" size={20} color={colors.neutral[0]} />
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text variant="label-large" color="inverse">
            {userName}
          </Text>

          <View style={reviewStyles.ratingRow}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Image
                key={index}
                source={
                  index < rating
                    ? require('../../assets/rayoreview_filled.png')
                    : require('../../assets/rayoreview.png')
                }
                style={reviewStyles.ratingIcon}
              />
            ))}

            <Text
              variant="label-small"
              color="inverse"
              style={reviewStyles.timeAgo}
            >
              {timeAgo}
            </Text>
          </View>
        </View>
      </View>

      <Text
        variant="label-medium"
        color="inverse"
        style={reviewStyles.comment}
      >
        {comment}
      </Text>
    </View>
  );
}

export default function ActivityId() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const activityId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { session, showAuthPrompt } = useAuth();
  const [showAllReviews, setShowAllReviews] = useState(false);

  const handleGoBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/home');
    }
  }, [router]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        handleGoBack();
        return true;
      },
    );

    return () => subscription.remove();
  }, [handleGoBack]);

  const { data: activityData, isPending } = useQuery({
    queryKey: getActivityControllerFindActivityByIdQueryKey(activityId),
    queryFn: () => activityControllerFindActivityById(activityId),
  });

  // ordenar reviews por fecha (mas recientes primero)
  const sortedReviews = React.useMemo(() => {
    return [...MOCK_REVIEWS].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime(),
    );
  }, []);

  const visibleReviews = React.useMemo(() => {
    if (showAllReviews) return sortedReviews;
    return sortedReviews.slice(0, 2);
  }, [sortedReviews, showAllReviews]);

  // Memoized computations that need to be called on every render
  const formattedStartDate = React.useMemo(() => {
    if (!activityData?.startDate) return { dayDate: '', time: '' };
    try {
      const date = new Date(activityData.startDate);
      const dayDate = date.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      const time = date.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return { dayDate, time };
    } catch (error) {
      console.warn('Failed to format activity start date', error);
      return { dayDate: '', time: '' };
    }
  }, [activityData?.startDate]);

  const formattedLocation = React.useMemo(() => {
    return activityData?.locationName || activityData?.location?.address || '';
  }, [activityData?.locationName, activityData?.location?.address]);

  const eventDetails = React.useMemo(() => {
    return [formattedStartDate.dayDate, formattedLocation]
      .filter(Boolean)
      .join(', ');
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
          onPress={handleGoBack}
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { }} style={styles.headerButton}>
          <Ionicons name="share-outline" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero Image - Edge to Edge */}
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
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text variant="h0" color="inverse">
            {activityData.title}
          </Text>
        </View>

        {/* Info Boxes */}
        <View style={styles.infoBoxesContainer}>
          <InfoBox
            icon="calendar-outline"
            primaryLabel={formattedStartDate.dayDate}
            secondaryLabel={formattedStartDate.time}
          />

          <InfoBox
            icon="location-outline"
            primaryLabel={activityData?.locationName || 'Por definir'}
            secondaryLabel={activityData?.location?.address || ''}
          />

          <InfoBox
            icon="ticket-outline"
            primaryLabel={`Desde ${activityData.sellables && activityData.sellables.length > 0
              ? `$${activityData.sellables[0].price}`
              : 'N/A'
              }`}
            secondaryLabel=""
          />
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
              <Text
                variant="label-large"
                color="inverse"
                style={styles.hostName}
              >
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
        />{/* REVIEWS SECTION (placeholder) */}
        {/* REVIEWS SECTION */}
        <View
          style={{
            paddingHorizontal: spacing[5],
            marginBottom: spacing[10],
          }}
        >
          {/* Header Reviews + Ver todas */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: spacing[4],
            }}
          >
            <Text variant="h2" color="inverse">
              Reviews
            </Text>

            {sortedReviews.length > 2 && (
              <TouchableOpacity
                onPress={() => {
                  LayoutAnimation.configureNext(
                    LayoutAnimation.Presets.easeInEaseOut,
                  );
                  setShowAllReviews((prev) => !prev);
                }}
              >
                <Text variant="label-large" color="inverse">
                  {showAllReviews ? 'Ver menos' : 'Ver todas'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Lista de reviews */}
          {visibleReviews.map((review) => (
            <ReviewCard
              key={review.id}
              userName={review.userName}
              rating={review.rating}
              comment={review.comment}
              createdAt={review.createdAt}
              media={review.media}
            />
          ))}
        </View>
      </ScrollView >



      {/* Call to Action Button */}
      <View View style={styles.ctaContainer} >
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
      </View >


    </View >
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
          <SkeletonBox width={24} height={24} style={{ borderRadius: 12 }} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <SkeletonBox width={24} height={24} style={{ borderRadius: 12 }} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <SkeletonBox width="100%" height={height * 0.35} style={{ borderRadius: 0 }} />
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <SkeletonBox width="80%" height={32} style={{ marginBottom: spacing[2] }} />
        </View>

        {/* Info Boxes */}
        <View style={styles.infoBoxesContainer}>
          <SkeletonBox width="100%" height={60} style={{ marginBottom: spacing[4], borderRadius: 8 }} />
          <SkeletonBox width="100%" height={60} style={{ marginBottom: spacing[4], borderRadius: 8 }} />
          <SkeletonBox width="100%" height={60} style={{ borderRadius: 8 }} />
        </View>

        {/* Host Section */}
        <View style={styles.hostSection}>
          <View style={styles.hostInfo}>
            <SkeletonBox width={40} height={40} style={{ borderRadius: 20, marginRight: spacing[4] }} />
            <View style={styles.hostDetails}>
              <SkeletonBox width="70%" height={20} style={{ marginBottom: spacing[1] }} />
            </View>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.descriptionSection}>
          <SkeletonBox width="60%" height={24} style={{ marginBottom: spacing[4] }} />
          <SkeletonBox width="95%" height={16} style={{ marginBottom: spacing[2] }} />
          <SkeletonBox width="90%" height={16} style={{ marginBottom: spacing[2] }} />
          <SkeletonBox width="85%" height={16} style={{ marginBottom: spacing[4] }} />
        </View>

        {/* Map Section */}
        <View style={{ paddingHorizontal: spacing[5], marginBottom: spacing[6] }}>
          <SkeletonBox width="100%" height={200} style={{ borderRadius: 12 }} />
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
      <View style={styles.ctaContainer}>
        <SkeletonBox width="100%" height={48} style={{ borderRadius: borderRadius.lg }} />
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
    height: height * 0.35,
    marginBottom: spacing[4],
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroImagePlaceholder: {
    backgroundColor: colors.neutral[900],
  },
  titleSection: {
    paddingHorizontal: spacing[5],
    marginBottom: spacing[2],
  },
  infoBoxesContainer: {
    paddingHorizontal: spacing[3],
    gap: spacing[4],
    marginBottom: spacing[8],
  },
  hostSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hostProfileImage: {
    width: spacing[10],
    height: spacing[10],
    borderRadius: borderRadius.full,
    marginRight: spacing[4],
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

const reviewStyles = StyleSheet.create({

  // card de review styles
  card: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  header: {
    flexDirection: 'row',
    marginBottom: spacing[3],
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[700],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  ratingRow: {
    flexDirection: 'row',
    marginTop: spacing[1],
  },
  ratingIcon: {
    width: 16,
    height: 16,
    marginRight: 2,
    resizeMode: 'contain',
  },
  comment: {
    lineHeight: spacing[5],
  },

  timeAgo: {
    marginLeft: spacing[3],
    opacity: 0.7,
  },

  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});
