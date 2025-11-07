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

  console.log('🚀 ~ useActivityOrders ~ Activity orders:', {
    activityId,
    ordersCount: orders.length,
    orders: orders.map(o => ({
      id: o.id,
      status: o.status,
      total: o.total,
      activityTitle: o.activity?.title,
    }))
  });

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
