import React, { useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  BackHandler,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import {
  organizationApiControllerFindOne,
  getOrganizationApiControllerFindOneQueryKey,
  activityControllerFindActivities,
  getActivityControllerFindActivitiesQueryKey,
  reviewControllerFind,
  getReviewControllerFindQueryKey,
  type ActivityResponseDto,
} from '@pulse/api-client/react';
import { colors, spacing, borderRadius, Text } from '../../design-system';
import ActivityCard from '../../components/cards/ActivityCard';
import { ReviewCard } from '../../components/cards/ReviewCard';
import { Avatar } from '../../components/ui/Avatar';
import RayIcon from '../../components/ui/RayIcon';

export default function OrganizationProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding =
    Platform.OS === 'web' ? spacing[4] : insets.top + spacing[2];
  const { id } = useLocalSearchParams<{ id: string }>();

  const handleGoBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/home');
    }
  }, [router]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleGoBack();
      return true;
    });
    return () => sub.remove();
  }, [handleGoBack]);

  const {
    data: organization,
    isPending,
    error,
  } = useQuery({
    queryKey: id
      ? getOrganizationApiControllerFindOneQueryKey(id)
      : ['organization', 'missing-id'],
    queryFn: () => organizationApiControllerFindOne(id!),
    enabled: Boolean(id),
  });

  const ownerId = organization?.ownerId;

  const activitiesParams = { organizerId: ownerId, upcoming: true } as const;
  const { data: activitiesData } = useQuery({
    queryKey: ownerId
      ? getActivityControllerFindActivitiesQueryKey(activitiesParams)
      : ['activities', 'organizer-missing'],
    queryFn: () => activityControllerFindActivities(activitiesParams),
    enabled: Boolean(ownerId),
  });

  const reviewsParams = { organizerId: ownerId } as const;
  const { data: reviewsData } = useQuery({
    queryKey: ownerId
      ? getReviewControllerFindQueryKey(reviewsParams)
      : ['reviews', 'organizer-missing'],
    queryFn: () => reviewControllerFind(reviewsParams),
    enabled: Boolean(ownerId),
  });

  if (isPending) {
    return (
      <View
        style={[styles.container, { paddingTop: topPadding }, styles.centered]}
      >
        <Header onBack={handleGoBack} />
        <Text variant="body1" color="muted">
          Cargando...
        </Text>
      </View>
    );
  }

  if (error || !organization) {
    return (
      <View
        style={[styles.container, { paddingTop: topPadding }, styles.centered]}
      >
        <Header onBack={handleGoBack} />
        <Text variant="body1" color="muted">
          No encontramos la organización.
        </Text>
      </View>
    );
  }

  const ratingAverage =
    organization.rating.average !== null
      ? organization.rating.average.toFixed(1)
      : null;
  const activities = activitiesData?.activities ?? [];
  const reviews = reviewsData?.reviews ?? [];

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <Header onBack={handleGoBack} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Avatar uri={organization.avatar ?? undefined} size={80} />
          <View style={styles.heroText}>
            <Text variant="h0" color="inverse">
              {organization.name}
            </Text>
            {organization.favoriteCategory ? (
              <Text variant="body1" color="muted">
                {organization.favoriteCategory.name}
              </Text>
            ) : null}
            {organization.address ? (
              <Text variant="body2" color="muted">
                {organization.address}
              </Text>
            ) : null}
          </View>
          {ratingAverage ? (
            <View style={styles.ratingPill}>
              <View style={styles.ratingPillRow}>
                <RayIcon active style={styles.ratingPillIcon} />
                <Text variant="h3" color="inverse">
                  {ratingAverage}
                </Text>
              </View>
              <Text variant="caption" color="muted">
                +{organization.rating.count}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Organizer badge */}
        <View style={styles.badgeRow}>
          <View style={styles.badgeIcon}>
            <Ionicons name="star" size={16} color={colors.neutral[1000]} />
          </View>
          <Text variant="label-large" color="inverse">
            Organizador
          </Text>
        </View>

        {/* Description */}
        {organization.description ? (
          <View style={styles.section}>
            <Text variant="body1" color="muted" style={styles.description}>
              {organization.description}
            </Text>
          </View>
        ) : null}

        {/* Reviews */}
        {reviews.length > 0 ? (
          <View style={styles.section}>
            <Text variant="h2" color="inverse" style={styles.sectionTitle}>
              Reseñas
            </Text>
            <FlatList
              data={reviews}
              keyExtractor={(r) => r.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.reviewsRow}
              ItemSeparatorComponent={() => (
                <View style={{ width: spacing[3] }} />
              )}
              renderItem={({ item }) => (
                <View style={styles.reviewCardWrapper}>
                  <ReviewCard
                    userName={item.userName}
                    rating={item.rating}
                    comment={item.comment}
                    createdAt={
                      typeof item.createdAt === 'string'
                        ? item.createdAt
                        : new Date(item.createdAt).toISOString()
                    }
                    userAvatarUrl={item.userAvatarUrl ?? null}
                  />
                </View>
              )}
            />
          </View>
        ) : null}

        {/* Upcoming events */}
        {activities.length > 0 ? (
          <View style={styles.section}>
            <Text variant="h2" color="inverse" style={styles.sectionTitle}>
              Próximos eventos
            </Text>
            {activities.map((activity) => (
              <UpcomingActivityItem
                key={activity.id}
                activity={activity}
                onPress={() => router.push(`/activity/${activity.id}`)}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Header({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.headerButton}>
        <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
      </TouchableOpacity>
    </View>
  );
}

function UpcomingActivityItem({
  activity,
  onPress,
}: {
  activity: ActivityResponseDto;
  onPress: () => void;
}) {
  const bannerRaw = activity.banner as unknown;
  const banner =
    typeof bannerRaw === 'string' && bannerRaw.length > 0
      ? bannerRaw
      : (activity.images?.[0] ?? '');
  const locationName = activity.locationName as unknown;
  return (
    <ActivityCard
      activity={{
        id: activity.id,
        title: activity.title,
        banner,
        date: activity.startDate as unknown as string,
        timeLeft: '',
        locationName:
          typeof locationName === 'string' ? locationName : undefined,
        location: {
          address: activity.location?.address ?? '',
          latitude: activity.location?.latitude ?? 0,
          longitude: activity.location?.longitude ?? 0,
        },
      }}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[10],
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[2],
    paddingBottom: spacing[2],
  },
  headerButton: {
    padding: spacing[2],
    backgroundColor: colors.overlay.black.soft,
    borderRadius: borderRadius.full,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[2],
    gap: spacing[3],
  },
  heroText: {
    flex: 1,
    gap: spacing[1],
  },
  ratingPill: {
    alignItems: 'flex-end',
    gap: spacing[1],
  },
  ratingPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  ratingPillIcon: {
    width: 16,
    height: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[5],
    paddingTop: spacing[6],
  },
  badgeIcon: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[6],
  },
  sectionTitle: {
    marginBottom: spacing[3],
  },
  description: {
    lineHeight: 22,
  },
  reviewsRow: {
    paddingRight: spacing[5],
  },
  reviewCardWrapper: {
    width: 260,
  },
});
