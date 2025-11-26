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

  const apiParams: OrderControllerGetMyActivitiesParams | undefined = type
    ? { type }
    : undefined;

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
  return {
    data: activities,
    isLoading,
    error,
    refetch,
    isRefetching,
  };
}
