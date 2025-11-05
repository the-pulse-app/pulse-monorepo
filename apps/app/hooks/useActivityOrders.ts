import { useMemo } from 'react';
import { useMyActivities } from './useMyActivities';
import type { OrderResponseDto } from '@pulse/api-client/react';

export interface UseActivityOrdersParams {
  activityId: string;
}

export function useActivityOrders({ activityId }: UseActivityOrdersParams) {
  const { upcoming, past, isLoading, error, refetch, isRefetching } =
    useMyActivities();

  const activityOrders = useMemo(() => {
    // Combine all activities (upcoming and past)
    const allActivities = [...upcoming, ...past];

    // Filter orders for the specific activity
    return allActivities.filter(
      (activity) => activity.activityId === activityId
    );
  }, [upcoming, past, activityId]);

  return {
    orders: activityOrders,
    isLoading,
    error,
    refetch,
    isRefetching,
    hasMultipleOrders: activityOrders.length > 1,
    hasSingleOrder: activityOrders.length === 1,
    hasNoOrders: activityOrders.length === 0,
  };
}
