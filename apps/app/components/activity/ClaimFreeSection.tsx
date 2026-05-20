import React from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getOrderControllerGetClaimFreeTicketStatusQueryKey,
  orderControllerGetClaimFreeTicketStatus,
} from '@pulse/api-client/react';
import { useQuery } from '@tanstack/react-query';
import { colors, Text, spacing, borderRadius } from '../../design-system';
import Button from '../ui/Button';

interface ClaimFreeSectionProps {
  activityId?: string;
  activityData: {
    id: string;
    title?: string | null;
    banner?: string | null;
    startDate: string | Date;
    location?: { address?: string | null } | null;
    sellables?: Array<{
      id: string;
      isClaimableFree?: boolean;
    }>;
    schedules?: any[];
  };
  session: unknown;
  showAuthPrompt: (redirectTo?: string) => void;
}

export function ClaimFreeSection({
  activityId,
  activityData,
  session,
  showAuthPrompt,
}: ClaimFreeSectionProps) {
  const router = useRouter();

  const claimableSellable = React.useMemo(
    () => activityData?.sellables?.find((sellable) => sellable.isClaimableFree),
    [activityData?.sellables],
  );
  const shouldFetchClaimStatus = Boolean(
    session && activityId && claimableSellable,
  );

  const { data: claimStatusData, isPending: isClaimStatusLoading } = useQuery({
    queryKey: activityId
      ? getOrderControllerGetClaimFreeTicketStatusQueryKey(activityId)
      : ['claimFreeStatus', 'missing-activity'],
    queryFn: () => orderControllerGetClaimFreeTicketStatus(activityId!),
    enabled: shouldFetchClaimStatus,
  });

  const handleClaimPress = async () => {
    if (!session) {
      showAuthPrompt(activityId ? `/activity/${activityId}` : undefined);
      return;
    }

    if (claimStatusData?.alreadyClaimed) {
      router.replace('/(tabs)/activities');
      return;
    }

    if (
      !claimableSellable?.id ||
      claimStatusData?.reason === 'SOLD_OUT' ||
      claimStatusData?.reason === 'NOT_VISIBLE'
    ) {
      return;
    }

    const formattedDate = new Date(activityData.startDate).toLocaleDateString(
      'es-ES',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      },
    );

    const formattedTime = new Date(activityData.startDate).toLocaleTimeString(
      'es-ES',
      {
        hour: '2-digit',
        minute: '2-digit',
      },
    );

    const checkoutData = {
      activityId: activityData.id,
      activityTitle: activityData.title || 'Sin titulo',
      activityBanner: activityData.banner || '',
      activityLocation: activityData.location?.address || 'Sin ubicacion',
      activityDate: formattedDate,
      activityTime: formattedTime,
      sellables: [claimableSellable],
      schedules: activityData.schedules || [],
      mode: 'claim-free' as const,
    };

    await AsyncStorage.setItem('checkoutData', JSON.stringify(checkoutData));
    router.push('/checkout');
  };

  if (!claimableSellable) {
    return null;
  }

  const showClaimStatusLoader = shouldFetchClaimStatus && isClaimStatusLoading;

  return (
    <View style={styles.claimInlineContainer}>
      <View
        style={[
          styles.claimInlineRow,
          showClaimStatusLoader
            ? styles.claimInlineRowLoading
            : styles.claimInlineRowReady,
        ]}
      >
        {showClaimStatusLoader ? (
          <ActivityIndicator size="small" color={colors.primary[500]} />
        ) : (
          <>
            <Text
              variant="label-medium"
              color="inverse"
              style={styles.claimInlineTitle}
            >
              {claimStatusData?.alreadyClaimed
                ? 'Ya reclamaste tu ticket gratis'
                : 'Pedi tu acceso gratis!'}
            </Text>

            <Button
              title={
                claimStatusData?.alreadyClaimed
                  ? 'Ver'
                  : claimStatusData?.reason === 'SOLD_OUT'
                    ? 'Agotado'
                    : 'Reclamar'
              }
              onPress={handleClaimPress}
              variant="outline"
              size="small"
              style={styles.claimPrimaryOutlineButton}
              textStyle={styles.claimPrimaryOutlineButtonText}
              disabled={claimStatusData?.reason === 'SOLD_OUT'}
            />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  claimInlineContainer: {
    marginHorizontal: spacing[2],
    marginBottom: spacing[4],
    borderRadius: borderRadius['2xl'],
    backgroundColor: colors.neutral[900],
    borderWidth: 1,
    borderColor: colors.neutral[700],
    overflow: 'hidden',
  },
  claimInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  claimInlineRowReady: {
    justifyContent: 'space-between',
  },
  claimInlineRowLoading: {
    justifyContent: 'center',
  },
  claimInlineTitle: {
    flex: 1,
    marginRight: spacing[2],
  },
  claimPrimaryOutlineButton: {
    // borderColor: colors.primary[500],
  },
  claimPrimaryOutlineButtonText: {
    color: colors.primary[500],
  },
});
