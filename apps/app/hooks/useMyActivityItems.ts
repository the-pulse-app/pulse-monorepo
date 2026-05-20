import { useQuery } from '@tanstack/react-query';
import {
  getOrderItemControllerGetMyActivityItemsQueryKey,
  orderItemControllerGetMyActivityItems,
} from '@pulse/api-client/react';

export interface UseMyActivityItemsParams {
  activityId: string;
}

export function useMyActivityItems({ activityId }: UseMyActivityItemsParams) {
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: getOrderItemControllerGetMyActivityItemsQueryKey({ activityId }),
    queryFn: () => orderItemControllerGetMyActivityItems({ activityId }),
    enabled: !!activityId,
  });

  return {
    items: data?.items ?? [],
    totals: data?.totals,
    schedules: data?.schedules ?? [],
    isLoading,
    error,
    refetch,
    isRefetching,
  };
}
