import { useQuery } from '@tanstack/react-query';
import {
  getOrderControllerGetMyActivitiesQueryKey,
  orderControllerGetMyActivities,
  type UserActivitiesResponseDto,
  type UserActivitySummaryDto,
  type OrderControllerGetMyActivitiesParams,
} from '@pulse/api-client/react';

export interface UseMyActivitiesParams {
  type?: 'upcoming' | 'past';
}

// Export the API types for use in other components
export type { UserActivitySummaryDto as GroupedActivity };
export type { UserActivitiesResponseDto };

export function useMyActivities(params: UseMyActivitiesParams = {}) {
  const { type } = params;

  const apiParams: OrderControllerGetMyActivitiesParams | undefined = type ? { type } : undefined;

  const {
    data: activitiesResponse,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: getOrderControllerGetMyActivitiesQueryKey(apiParams),
    queryFn: () => orderControllerGetMyActivities(apiParams),
  });

  const activities = activitiesResponse?.activities || [];
  const total = activitiesResponse?.total || 0;

  console.log('🚀 ~ useMyActivities ~ Final data:', {
    type,
    activitiesCount: activities.length,
    total,
    activities: activities.map(a => ({
      activityId: a.activityId,
      title: a.activityTitle,
      orderCount: a.orderCount,
      totalAmount: a.totalAmount,
    }))
  });

  return {
    activities,
    total,
    isLoading,
    error,
    refetch,
    isRefetching,
  };
}

export function useMyUpcomingActivities() {
  const { activities, isLoading, error, refetch, isRefetching } =
    useMyActivities({ type: 'upcoming' });
  console.log('🚀 ~ useMyUpcomingActivities ~ activities:', activities);
  return {
    data: activities,
    isLoading,
    error,
    refetch,
    isRefetching,
  };
}

export function useMyPastActivities() {
  const { activities, isLoading, error, refetch, isRefetching } =
    useMyActivities({ type: 'past' });
  console.log('🚀 ~ useMyPastActivities ~ activities:', activities);
  return {
    data: activities,
    isLoading,
    error,
    refetch,
    isRefetching,
  };
}
