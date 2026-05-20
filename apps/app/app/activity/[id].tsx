import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  Alert,
  ActionSheetIOS,
  Linking,
  Platform,
  Modal,
  Pressable,
  Animated,
  BackHandler,
  Share,
  LayoutAnimation,
  UIManager,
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
  reviewControllerFind,
  ReviewResponseDto,
} from '@pulse/api-client/react';
import { useQuery } from '@tanstack/react-query';
import { getTimeAgo } from '@/utils/date';
import { reviewStyles } from '../../styles/reviewStyles';
import { ReviewsBox } from '@/components/ui/ReviewsBox';
import { useSnackbar } from '@/design-system/components/SnackbarProvider';
import { configuration } from '@/lib/configuration';
import { ClaimFreeSection } from '@/components/activity/ClaimFreeSection';
import { buildActivityPath } from '@/utils/activityLinks';

// habilitar LayoutAnimation en Android

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { height, width } = Dimensions.get('window');
const HERO_WIDTH = Platform.OS === 'web' ? Math.min(width, 900) : width;
const HERO_HEIGHT =
  Platform.OS === 'web' ? Math.round((HERO_WIDTH * 9) / 16) : height * 0.35;

function getFirstString(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const resolved = getFirstString(item);
      if (resolved) {
        return resolved;
      }
    }
    return null;
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;

    for (const key of ['url', 'publicUrl', 'src', 'value', 'label', 'name']) {
      const resolved = getFirstString(record[key]);
      if (resolved) {
        return resolved;
      }
    }

    for (const nestedValue of Object.values(record)) {
      const resolved = getFirstString(nestedValue);
      if (resolved) {
        return resolved;
      }
    }
  }

  return null;
}

function getStringList(value: unknown): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => getFirstString(item))
      .filter((item): item is string => Boolean(item));
  }

  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  const singleValue = getFirstString(value);
  return singleValue ? [singleValue] : [];
}

function getDisplayText(value: unknown, separator = '\n'): string {
  return getStringList(value).join(separator);
}

function SkeletonBox({
  width,
  height,
  style,
}: {
  width: string | number;
  height: number;
  style?: any;
}) {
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
      ]),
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
  media: string[];
}) {
  const timeAgo = getTimeAgo(createdAt);

  return (
    <View style={reviewStyles.card}>
      <View style={reviewStyles.header}>
        <View style={reviewStyles.avatar}>
          {media ? (
            <Image source={{ uri: media }} style={reviewStyles.avatarImage} />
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

      <Text variant="label-medium" color="inverse" style={reviewStyles.comment}>
        {comment}
      </Text>
    </View>
  );
}

function ActivityItemsList({
  title,
  items,
  iconName,
  iconColor,
}: {
  title: string;
  items: string[];
  iconName: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.activityItemsGroup}>
      <Text variant="label-large" color="inverse" style={styles.itemsTitle}>
        {title}
      </Text>

      <View style={styles.activityItemsList}>
        {items.map((item, index) => (
          <View key={`${title}-${index}-${item}`} style={styles.activityItem}>
            <Ionicons
              name={iconName}
              size={18}
              color={iconColor}
              style={styles.activityItemIcon}
            />
            <Text
              variant="label-large"
              color="inverse"
              style={styles.activityItemText}
            >
              {item}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function ActivityId() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const activityId = Array.isArray(params.id) ? params.id[0] : params.id;
  const webHeroScrollRef = useRef<ScrollView>(null);
  const { session, showAuthPrompt } = useAuth();
  const { showSuccess, showError } = useSnackbar();

  const [reviews, setReviews] = useState<ReviewResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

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

  const {
    data: activityData,
    isPending,
    error: activityError,
  } = useQuery({
    queryKey: activityId
      ? getActivityControllerFindActivityByIdQueryKey(activityId)
      : ['activity', 'missing-activity-id'],
    queryFn: () => activityControllerFindActivityById(activityId!),
    enabled: Boolean(activityId),
  });

  const shareUrl = React.useMemo(() => {
    const activityPath = buildActivityPath({
      title: activityData?.title,
      fallbackRef: activityData?.id || activityId || null,
    });

    if (!activityPath) return null;

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return `${window.location.origin}${activityPath}`;
    }

    const { webUrl } = configuration();
    return `${webUrl}${activityPath}`;
  }, [activityData?.id, activityData?.title, activityId]);

  const copyToClipboardWeb = React.useCallback(async (text: string) => {
    if (typeof navigator === 'undefined') {
      throw new Error('La API del portapapeles no está disponible');
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    if (typeof document === 'undefined') {
      throw new Error('La API del portapapeles no está disponible');
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.opacity = '0';

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
      const ok = document.execCommand('copy');
      if (!ok) {
        throw new Error('Falló `document.execCommand("copy")`');
      }
    } finally {
      document.body.removeChild(textarea);
    }
  }, []);

  const handleShare = React.useCallback(async () => {
    if (!shareUrl) return;

    if (Platform.OS === 'web') {
      try {
        await copyToClipboardWeb(shareUrl);
        showSuccess('Link copiado');
      } catch (error) {
        console.warn('Failed to copy share link', error);
        showError('No se pudo copiar el link');
      }
      return;
    }

    try {
      await Share.share({
        title: activityData?.title ?? 'Actividad',
        message: activityData?.title
          ? `${activityData.title}\n${shareUrl}`
          : shareUrl,
        url: shareUrl,
      });
    } catch (error) {
      console.warn('Failed to share activity', error);
      showError('No se pudo compartir');
    }
  }, [
    activityData?.title,
    copyToClipboardWeb,
    shareUrl,
    showError,
    showSuccess,
  ]);

  useEffect(() => {
    if (!activityId) {
      setReviews([]);
      setLoading(false);
      setError('No se pudo identificar la actividad');
      return;
    }

    const fetchReviews = async () => {
      try {
        setLoading(true);
        const response = await reviewControllerFind({
          activityId,
        });
        setReviews(response.reviews ?? []);
      } catch (err) {
        console.error(err);
        setError('No se pudieron cargar las reviews');
      } finally {
        setLoading(false);
      }
    };

    void fetchReviews();
  }, [activityId]);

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
    return (
      getFirstString(activityData?.locationName) ||
      activityData?.location?.address ||
      ''
    );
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

  const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  const staticMapPreviewUrl = React.useMemo(() => {
    if (coordinateData.latitude === null || coordinateData.longitude === null) {
      return null;
    }

    const lat = coordinateData.latitude.toFixed(6);
    const lon = coordinateData.longitude.toFixed(6);
    const marker = encodeURIComponent(`color:red|${lat},${lon}`);
    const params = `center=${lat},${lon}&zoom=15&size=600x300&scale=2&maptype=roadmap&markers=${marker}`;
    const keyParam = googleMapsApiKey
      ? `&key=${encodeURIComponent(googleMapsApiKey)}`
      : '';

    return `https://maps.googleapis.com/maps/api/staticmap?${params}${keyParam}`;
  }, [coordinateData.latitude, coordinateData.longitude, googleMapsApiKey]);

  const galleryImages = React.useMemo(() => {
    if (!activityData) return [] as string[];

    const activityImages = (
      activityData as typeof activityData & { images?: string[] | null }
    ).images;

    if (Array.isArray(activityImages) && activityImages.length > 0) {
      return activityImages.filter(
        (image): image is string =>
          typeof image === 'string' && image.length > 0,
      );
    }

    if (
      typeof activityData.banner === 'string' &&
      activityData.banner.length > 0
    ) {
      return [activityData.banner];
    }

    return [] as string[];
  }, [activityData]);

  const organizerAvatar = React.useMemo(
    () =>
      getFirstString(
        (activityData?.organizer as { avatar?: unknown } | undefined)?.avatar,
      ),
    [activityData?.organizer],
  );

  const organizerName = React.useMemo(
    () =>
      getFirstString(
        (activityData?.organizer as { name?: unknown } | undefined)?.name,
      ) || '',
    [activityData?.organizer],
  );

  const descriptionText = React.useMemo(
    () => getDisplayText(activityData?.description),
    [activityData?.description],
  );

  const requiredItems = React.useMemo(
    () => getStringList(activityData?.requiredItems),
    [activityData?.requiredItems],
  );

  const includedItems = React.useMemo(
    () => getStringList(activityData?.includedItems),
    [activityData?.includedItems],
  );

  const hasActivityItems = requiredItems.length > 0 || includedItems.length > 0;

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
    const webUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
    const encodedLabel = encodeURIComponent(labelRaw);

    if (Platform.OS === 'web') {
      Linking.openURL(webUrl).catch((error) => {
        console.warn('Failed to open map URL', error);
      });
      return;
    }

    const googleMapsUrl =
      Platform.OS === 'ios'
        ? `comgooglemaps://?q=${encodedLabel}&center=${lat},${lon}`
        : `google.navigation:q=${lat},${lon}`;
    const wazeUrl = `waze://?ll=${lat},${lon}&navigate=yes`;
    const appleMapsUrl = `maps://?ll=${lat},${lon}&q=${encodedLabel}`;

    const candidates = [
      { label: 'Google Maps', url: googleMapsUrl },
      { label: 'Waze', url: wazeUrl },
      ...(Platform.OS === 'ios' ? [{ label: 'Mapas', url: appleMapsUrl }] : []),
    ];

    const openUrl = (url: string) => {
      Linking.openURL(url).catch(() => {
        Linking.openURL(webUrl).catch((error) => {
          console.warn('Failed to open map URL', error);
        });
      });
    };

    const showOptions = async () => {
      const available: { label: string; url: string }[] = [];

      for (const app of candidates) {
        try {
          const canOpen = await Linking.canOpenURL(app.url);
          if (canOpen) {
            available.push(app);
          }
        } catch (error) {
          console.warn('Failed to check map app availability', error);
        }
      }

      if (available.length === 0) {
        openUrl(webUrl);
        return;
      }

      if (Platform.OS === 'ios') {
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options: [...available.map((app) => app.label), 'Cancelar'],
            cancelButtonIndex: available.length,
            title: 'Abrir en',
          },
          (buttonIndex) => {
            if (buttonIndex < available.length) {
              openUrl(available[buttonIndex].url);
            }
          },
        );
      } else {
        Alert.alert('Abrir en', undefined, [
          ...available.map((app) => ({
            text: app.label,
            onPress: () => openUrl(app.url),
          })),
          { text: 'Cancelar', style: 'cancel' },
        ]);
      }
    };

    void showOptions();
  }, [
    coordinateData.hasValidCoordinates,
    coordinateData.latitude,
    coordinateData.longitude,
    formattedLocation,
    activityData?.title,
  ]);

  useEffect(() => {
    setActiveSlideIndex(0);
  }, [activityData?.id]);

  if (!activityId) {
    return (
      <View style={styles.container}>
        <View style={styles.centeredState}>
          <Text variant="h3" color="inverse" style={styles.centeredStateTitle}>
            No pudimos encontrar esta actividad
          </Text>
          <Button title="Volver" onPress={handleGoBack} />
        </View>
      </View>
    );
  }

  if (isPending) {
    return <ActivityDetailsSkeleton />;
  }

  if (activityError || !activityData) {
    return (
      <View style={styles.container}>
        <View style={styles.centeredState}>
          <Text variant="h3" color="inverse" style={styles.centeredStateTitle}>
            No pudimos cargar esta actividad
          </Text>
          <Button title="Volver" onPress={handleGoBack} />
        </View>
      </View>
    );
  }

  const hasAvailableSellables = (activityData.sellables || []).some(
    (sellable) =>
      sellable.type === 'access' &&
      !sellable.isClaimableFree &&
      sellable.visible !== false &&
      (sellable.availableAmount ?? 0) > 0,
  );
  const startingAccessPrice = (activityData.sellables || [])
    .filter(
      (sellable) =>
        sellable.type === 'access' &&
        !sellable.isClaimableFree &&
        sellable.visible !== false,
    )
    .map((sellable) => sellable.price)
    .sort((a, b) => a - b)[0];
  const hasAvailableScheduleSlots = (activityData.schedules || []).some(
    (schedule) =>
      (schedule.slots || []).some(
        (slot) => slot.isActive !== false && (slot.availableOccupancy ?? 0) > 0,
      ),
  );
  const isSoldOut = !(hasAvailableSellables || hasAvailableScheduleSlots);

  const scrollToHeroSlide = (index: number) => {
    const nextIndex = Math.max(0, Math.min(index, galleryImages.length - 1));
    setActiveSlideIndex(nextIndex);

    if (Platform.OS === 'web') {
      webHeroScrollRef.current?.scrollTo({
        x: nextIndex * HERO_WIDTH,
        animated: true,
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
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
          {galleryImages.length > 0 ? (
            <>
              {Platform.OS === 'web' ? (
                <ScrollView
                  ref={webHeroScrollRef}
                  horizontal
                  pagingEnabled
                  scrollEnabled={galleryImages.length > 1}
                  showsHorizontalScrollIndicator={false}
                  style={styles.heroCarousel}
                  contentContainerStyle={[
                    styles.heroCarouselContent,
                    styles.heroCarouselContentWeb,
                  ]}
                  decelerationRate="fast"
                  snapToInterval={HERO_WIDTH}
                  snapToAlignment="start"
                  scrollEventThrottle={16}
                  onScroll={(event) => {
                    const nextIndex = Math.round(
                      event.nativeEvent.contentOffset.x / HERO_WIDTH,
                    );
                    if (nextIndex !== activeSlideIndex) {
                      setActiveSlideIndex(nextIndex);
                    }
                  }}
                  onMomentumScrollEnd={(event) => {
                    const nextIndex = Math.round(
                      event.nativeEvent.contentOffset.x /
                        event.nativeEvent.layoutMeasurement.width,
                    );
                    setActiveSlideIndex(nextIndex);
                  }}
                >
                  {galleryImages.map((item, index) => (
                    <View key={`${item}-${index}`} style={styles.heroSlide}>
                      <Image
                        source={{ uri: item }}
                        style={[styles.heroImage, styles.heroImageWeb]}
                        resizeMode="cover"
                        onError={(error) => {
                          console.warn(
                            'Failed to load activity image',
                            item,
                            error,
                          );
                        }}
                      />
                    </View>
                  ))}
                </ScrollView>
              ) : (
                <FlatList
                  data={galleryImages}
                  horizontal
                  pagingEnabled
                  nestedScrollEnabled
                  directionalLockEnabled
                  scrollEnabled={galleryImages.length > 1}
                  snapToInterval={width}
                  snapToAlignment="start"
                  decelerationRate="fast"
                  style={styles.heroCarousel}
                  contentContainerStyle={styles.heroCarouselContent}
                  keyExtractor={(item, index) => `${item}-${index}`}
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <View style={styles.heroSlide}>
                      <Image
                        source={{ uri: item }}
                        style={styles.heroImage}
                        resizeMode="cover"
                        onError={(error) => {
                          console.warn(
                            'Failed to load activity image',
                            item,
                            error,
                          );
                        }}
                      />
                    </View>
                  )}
                  onMomentumScrollEnd={(event) => {
                    const nextIndex = Math.round(
                      event.nativeEvent.contentOffset.x /
                        event.nativeEvent.layoutMeasurement.width,
                    );
                    setActiveSlideIndex(nextIndex);
                  }}
                />
              )}
              {/* {Platform.OS === 'web' && galleryImages.length > 1 ? (
                <>
                  <TouchableOpacity
                    style={[styles.heroNavButton, styles.heroNavButtonLeft]}
                    onPress={() => scrollToHeroSlide(activeSlideIndex - 1)}
                  >
                    <Ionicons
                      name="chevron-back"
                      size={20}
                      color={colors.neutral[0]}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.heroNavButton, styles.heroNavButtonRight]}
                    onPress={() => scrollToHeroSlide(activeSlideIndex + 1)}
                  >
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={colors.neutral[0]}
                    />
                  </TouchableOpacity>
                </>
              ) : null} */}
              <View style={styles.paginationDots}>
                {galleryImages.map((_, index) => (
                  <TouchableOpacity
                    key={`dot-${index}`}
                    onPress={() => scrollToHeroSlide(index)}
                    style={[
                      styles.paginationDot,
                      index === activeSlideIndex && styles.paginationDotActive,
                    ]}
                  />
                ))}
              </View>
            </>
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
            primaryLabel={formattedLocation || 'Por definir'}
            secondaryLabel={activityData?.location?.address || ''}
          />

          <InfoBox
            icon="ticket-outline"
            primaryLabel={`Desde ${startingAccessPrice !== undefined ? `$${startingAccessPrice}` : 'N/A'}`}
            secondaryLabel=""
          />
        </View>

        <ClaimFreeSection
          activityId={activityData.id}
          activityData={activityData}
          session={session}
          showAuthPrompt={showAuthPrompt}
        />

        {/* Host Information */}
        <View style={styles.hostSection}>
          <TouchableOpacity
            style={styles.hostInfo}
            onPress={() => {
              const organizationId = (
                activityData.organizer as { id?: string } | undefined
              )?.id;
              if (organizationId) {
                router.push(`/organization/${organizationId}`);
              }
            }}
            activeOpacity={0.7}
          >
            {organizerAvatar && (
              <Image
                source={{ uri: organizerAvatar }}
                style={styles.hostProfileImage}
                resizeMode="cover"
              />
            )}
            <View
              style={[
                styles.hostDetails,
                !organizerAvatar && styles.hostDetailsNoAvatar,
              ]}
            >
              <Text
                variant="label-large"
                color="inverse"
                style={styles.hostName}
              >
                {organizerName}
              </Text>
            </View>
          </TouchableOpacity>
          <ContactActions organizer={activityData.organizer} />
        </View>

        {/* Event Description */}
        <View style={styles.descriptionSection}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Acerca de este evento
          </Text>
          {descriptionText ? (
            <Text
              variant="label-large"
              color="inverse"
              style={styles.description}
            >
              {descriptionText}
            </Text>
          ) : null}
          {hasActivityItems ? (
            <View style={styles.activityItemsSection}>
              <ActivityItemsList
                title="Tenés que traer"
                items={requiredItems}
                iconName="alert-circle-outline"
                iconColor={colors.error[400]}
              />
              <ActivityItemsList
                title="Incluye"
                items={includedItems}
                iconName="checkmark-circle-outline"
                iconColor={colors.success[400]}
              />
            </View>
          ) : null}
        </View>

        <MapSection
          region={mapRegion}
          staticPreviewUrl={staticMapPreviewUrl}
          formattedAddress={activityData?.location?.address}
          onOpenMaps={handleOpenInMaps}
        />
        {/* REVIEWS SECTION */}
        <View
          style={{
            paddingHorizontal: spacing[5],
            marginBottom: spacing[10],
          }}
        >
          <ReviewsBox activityId={activityData.id} />
        </View>
      </ScrollView>

      {/* Call to Action Button */}
      <View style={styles.ctaContainer}>
        <Button
          title={isSoldOut ? 'SOLD OUT' : 'COMPRAR'}
          onPress={async () => {
            if (!session) {
              showAuthPrompt(`/activity/${activityData.id}`);
              return;
            }

            if (isSoldOut) {
              showError('Este evento está agotado.');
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
              activityBanner: galleryImages[0] || '',
              activityLocation:
                activityData.location?.address || 'Sin ubicación',
              activityDate: formattedDate,
              activityTime: formattedTime,
              organizerBankTransferEnabled:
                activityData.organizer?.bankTransferEnabled || false,
              organizerBankTransferInstructionsMarkdown:
                activityData.organizer?.bankTransferInstructionsMarkdown || '',
              hasLinkedMercadoPagoAccount:
                activityData.hasLinkedMercadoPagoAccount,
              sellables:
                activityData.sellables?.filter(
                  (sellable) => !sellable.isClaimableFree,
                ) || [],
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
          fullWidth={true}
          disabled={isSoldOut}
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
          <SkeletonBox
            width="100%"
            height={height * 0.35}
            style={{ borderRadius: 0 }}
          />
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <SkeletonBox
            width="80%"
            height={32}
            style={{ marginBottom: spacing[2] }}
          />
        </View>

        {/* Info Boxes */}
        <View style={styles.infoBoxesContainer}>
          <SkeletonBox
            width="100%"
            height={60}
            style={{ marginBottom: spacing[4], borderRadius: 8 }}
          />
          <SkeletonBox
            width="100%"
            height={60}
            style={{ marginBottom: spacing[4], borderRadius: 8 }}
          />
          <SkeletonBox width="100%" height={60} style={{ borderRadius: 8 }} />
        </View>

        {/* Host Section */}
        <View style={styles.hostSection}>
          <View style={styles.hostInfo}>
            <SkeletonBox
              width={40}
              height={40}
              style={{ borderRadius: 20, marginRight: spacing[4] }}
            />
            <View style={styles.hostDetails}>
              <SkeletonBox
                width="70%"
                height={20}
                style={{ marginBottom: spacing[1] }}
              />
            </View>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.descriptionSection}>
          <SkeletonBox
            width="60%"
            height={24}
            style={{ marginBottom: spacing[4] }}
          />
          <SkeletonBox
            width="95%"
            height={16}
            style={{ marginBottom: spacing[2] }}
          />
          <SkeletonBox
            width="90%"
            height={16}
            style={{ marginBottom: spacing[2] }}
          />
          <SkeletonBox
            width="85%"
            height={16}
            style={{ marginBottom: spacing[4] }}
          />
        </View>

        {/* Map Section */}
        <View
          style={{ paddingHorizontal: spacing[5], marginBottom: spacing[6] }}
        >
          <SkeletonBox width="100%" height={200} style={{ borderRadius: 12 }} />
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
      <View style={styles.ctaContainer}>
        <SkeletonBox
          width="100%"
          height={48}
          style={{ borderRadius: borderRadius.lg }}
        />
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
    height: HERO_HEIGHT,
    marginBottom: spacing[4],
    ...(Platform.OS === 'web'
      ? {
          width: HERO_WIDTH,
          alignSelf: 'center',
          borderRadius: borderRadius.lg,
          overflow: 'hidden',
          marginTop: spacing[6],
        }
      : {}),
  },
  heroCarousel: {
    height: HERO_HEIGHT,
  },
  heroCarouselContent: {
    height: HERO_HEIGHT,
  },
  heroCarouselContentWeb: {
    flexDirection: 'row',
  },
  heroSlide: {
    width: HERO_WIDTH,
    height: HERO_HEIGHT,
    overflow: 'hidden',
  },
  heroImage: {
    width: HERO_WIDTH,
    height: HERO_HEIGHT,
  },
  heroImageWeb: {
    backgroundColor: colors.neutral[1000],
    objectFit: 'cover',
  },
  heroImagePlaceholder: {
    backgroundColor: colors.neutral[900],
  },
  // heroNavButton: {
  //   position: 'absolute',
  //   top: HERO_HEIGHT / 2 - 18,
  //   zIndex: 2,
  //   width: 36,
  //   height: 36,
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   borderRadius: borderRadius.full,
  //   backgroundColor: colors.overlay.black.soft,
  // },
  // heroNavButtonLeft: {
  //   left: spacing[4],
  // },
  // heroNavButtonRight: {
  //   right: spacing[4],
  // },
  paginationDots: {
    position: 'absolute',
    bottom: spacing[4],
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing[2],
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.overlay.black.soft,
  },
  paginationDotActive: {
    backgroundColor: colors.neutral[0],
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
  activityItemsSection: {
    marginTop: spacing[4],
    gap: spacing[5],
  },
  activityItemsGroup: {
    gap: spacing[3],
  },
  itemsTitle: {
    color: colors.neutral[100],
  },
  activityItemsList: {
    gap: spacing[3],
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  },
  activityItemIcon: {
    marginTop: 2,
  },
  activityItemText: {
    flex: 1,
    lineHeight: 22,
    color: colors.neutral[200],
  },
  bottomSpacing: {
    height: spacing[24],
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    gap: spacing[4],
  },
  centeredStateTitle: {
    textAlign: 'center',
  },
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
    paddingTop: spacing[4],
    backgroundColor: colors.neutral[0],
    borderTopEndRadius: borderRadius.xl,
    borderTopStartRadius: borderRadius.xl,
    ...shadows.lg,
  },
  claimCtaWrapper: {
    marginBottom: spacing[3],
  },
  // ctaButton: {
  //   width: '100%',
  // },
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
