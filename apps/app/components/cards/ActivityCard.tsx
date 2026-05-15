import React from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import type { ActivityResponseDto } from '@pulse/api-client';
import { spacing, colors, Text } from '../../design-system';
import { formatDayMonth } from '../../utils/date';
import {
  getCheapestPrice,
  getStatusChip,
  getCategoryName,
  getActivityTypeName,
} from '../../utils/activities';

export type ActivityCardVariant = 'default' | 'hero';

interface ActivityCardProps {
  activity: ActivityResponseDto;
  variant?: ActivityCardVariant;
  onPress?: () => void;
}

function resolveBanner(banner: ActivityResponseDto['banner']): string | null {
  if (!banner) return null;
  if (typeof banner === 'string') return banner;
  const url = (banner as { url?: unknown })?.url;
  return typeof url === 'string' ? url : null;
}

function resolveLocationLabel(activity: ActivityResponseDto): string | null {
  if (activity.locationName && typeof activity.locationName === 'string') {
    return activity.locationName;
  }
  const address = activity.location?.address;
  if (typeof address === 'string' && address.length > 0) {
    const parts = address
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    return parts[parts.length - 2] ?? parts[parts.length - 1] ?? address;
  }
  return null;
}

function ActivityCard({
  activity,
  variant = 'default',
  onPress,
}: ActivityCardProps) {
  const isHero = variant === 'hero';
  const banner = resolveBanner(activity.banner);
  const category = getCategoryName(activity);
  const activityType = getActivityTypeName(activity);
  const status = getStatusChip(activity);
  const price = getCheapestPrice(activity.sellables);
  const location = resolveLocationLabel(activity);
  const startDate = activity.startDate ?? activity.date;

  const priceLabel = price
    ? price.isFree
      ? 'Gratis'
      : `desde $${Math.round(price.price).toLocaleString('es-AR')}`
    : null;

  const a11yLabel = [
    activity.title,
    location,
    formatDayMonth(startDate),
    priceLabel,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
    >
      {banner ? (
        <Image
          source={{ uri: banner }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.imageFallback]} />
      )}

      {activityType || category ? (
        <View style={styles.imageChipRow}>
          {activityType ? (
            <View style={[styles.imageChip, styles.typeChip]}>
              <Text
                variant="body2"
                style={styles.typeChipText}
                numberOfLines={1}
              >
                {activityType}
              </Text>
            </View>
          ) : null}
          {category ? (
            <View style={styles.imageChip}>
              <Text
                variant="body2"
                style={styles.categoryChipText}
                numberOfLines={1}
              >
                {category}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.glassFooter} pointerEvents="none">
        <BlurView
          intensity={Platform.OS === 'android' ? 80 : 50}
          tint="dark"
          experimentalBlurMethod="dimezisBlurView"
          style={[StyleSheet.absoluteFill, styles.blur]}
        />
        <View style={styles.glassTint} pointerEvents="none" />
        <View style={styles.footerContent}>
          <View style={styles.titleRow}>
            <Text
              variant={isHero ? 'h2' : 'h3'}
              color="inverse"
              style={styles.title}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {activity.title}
            </Text>
            {status ? (
              <View style={styles.statusChip}>
                <Text variant="body2" style={styles.statusChipText}>
                  {status.label}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItemFixed}>
              <Ionicons
                name="calendar-outline"
                size={12}
                color={colors.neutral[200]}
              />
              <Text variant="body2" style={styles.metaText} numberOfLines={1}>
                {formatDayMonth(startDate)}
              </Text>
            </View>
            {location ? (
              <>
                <View style={styles.metaDot} />
                <View style={styles.locationItem}>
                  <Ionicons
                    name="location-outline"
                    size={12}
                    color={colors.neutral[200]}
                  />
                  <Text
                    variant="body2"
                    style={styles.locationText}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {location}
                  </Text>
                </View>
              </>
            ) : null}
            {priceLabel ? (
              <Text variant="body2" style={styles.priceText} numberOfLines={1}>
                {priceLabel}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default React.memo(ActivityCard);

const styles = StyleSheet.create({
  card: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.neutral[900],
    position: 'relative',
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
  },
  imageFallback: {
    backgroundColor: colors.neutral[800],
  },
  imageChipRow: {
    position: 'absolute',
    top: spacing[3],
    left: spacing[3],
    right: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1.5],
    flexWrap: 'wrap',
  },
  imageChip: {
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: spacing[2],
    backgroundColor: colors.overlay.black.medium,
    maxWidth: '60%',
  },
  typeChip: {
    backgroundColor: colors.primary[500],
  },
  typeChipText: {
    color: colors.neutral[1000],
    fontWeight: '700',
  },
  categoryChipText: {
    color: colors.neutral[0],
    fontWeight: '500',
  },
  glassFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  blur: {
    // BlurView fills the footer
  },
  glassTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay.black.softer,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.overlay.white.soft,
  },
  footerContent: {
    padding: spacing[3],
    gap: spacing[1.5],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
  },
  title: {
    flex: 1,
    minWidth: 0,
  },
  statusChip: {
    backgroundColor: colors.primary[500],
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: spacing[2],
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
  statusChipText: {
    color: colors.neutral[1000],
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1.5],
    flexWrap: 'nowrap',
  },
  metaItemFixed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    flexShrink: 0,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    flexShrink: 1,
    minWidth: 0,
  },
  metaText: {
    color: colors.neutral[200],
  },
  locationText: {
    color: colors.neutral[200],
    flexShrink: 1,
    minWidth: 0,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 999,
    backgroundColor: colors.neutral[400],
    flexShrink: 0,
  },
  priceText: {
    color: colors.primary[500],
    fontWeight: '700',
    marginLeft: 'auto',
    paddingLeft: spacing[2],
    flexShrink: 0,
  },
  // Skeleton
  skeletonTitle: {
    flex: 1,
    height: 18,
    borderRadius: 4,
    backgroundColor: colors.neutral[800],
  },
  skeletonChip: {
    width: 64,
    height: 18,
    borderRadius: 999,
    backgroundColor: colors.neutral[800],
  },
  skeletonMeta: {
    width: '60%',
    height: 12,
    borderRadius: 4,
    backgroundColor: colors.neutral[800],
  },
});

export function ActivityCardSkeleton() {
  return (
    <View style={[styles.card, styles.imageFallback]}>
      <View style={styles.glassFooter}>
        <View style={[StyleSheet.absoluteFill, styles.glassTint]} />
        <View style={styles.footerContent}>
          <View style={styles.titleRow}>
            <View style={styles.skeletonTitle} />
            <View style={styles.skeletonChip} />
          </View>
          <View style={styles.skeletonMeta} />
        </View>
      </View>
    </View>
  );
}
