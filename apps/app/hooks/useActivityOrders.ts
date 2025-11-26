import { useQuery } from '@tanstack/react-query';
import {
  getOrderControllerGetActivityOrdersQueryKey,
  orderControllerGetActivityOrders,
  type OrderResponseDto,
} from '@pulse/api-client/react';

export interface UseActivityOrdersParams {
  activityId: string;
}

export function useActivityOrders({ activityId }: UseActivityOrdersParams) {
  const {
    data: ordersResponse,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: getOrderControllerGetActivityOrdersQueryKey(activityId),
    queryFn: () => orderControllerGetActivityOrders(activityId),
    enabled: !!activityId,
  });

  const orders = ordersResponse?.orders || [];

  return {
    orders,
    isLoading,
    error,
    refetch,
    isRefetching,
    hasMultipleOrders: orders.length > 1,
    hasSingleOrder: orders.length === 1,
    hasNoOrders: orders.length === 0,
    total: ordersResponse?.total || 0,
  };
}
