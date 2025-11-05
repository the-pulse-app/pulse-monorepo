import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getOrderControllerGetMyOrdersQueryKey,
  orderControllerGetMyOrders,
  type OrderResponseDto,
} from '@pulse/api-client/react';

export interface ActivityFromOrder {
  orderId: string;
  activityId: string;
  activityTitle: string;
  activityBanner?: string;
  startDate?: string;
  endDate?: string;
  orderStatus: string;
  orderTotal: number;
  orderDate: string;
}

export interface GroupedActivity {
  activityId: string;
  activityTitle: string;
  activityBanner?: string;
  startDate?: string;
  endDate?: string;
  orders: ActivityFromOrder[];
  orderCount: number;
  totalAmount: number;
}

export function useMyActivities() {
  const {
    data: ordersResponse,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: getOrderControllerGetMyOrdersQueryKey(),
    queryFn: () => orderControllerGetMyOrders(),
  });
  console.log('🚀 ~ useMyActivities ~ ordersResponse:', ordersResponse);

  const processedActivities = useMemo(() => {
    if (!ordersResponse?.orders) return { upcoming: [], past: [] };

    const now = new Date();
    const upcoming: ActivityFromOrder[] = [];
    const past: ActivityFromOrder[] = [];

    ordersResponse.orders.forEach((order: OrderResponseDto) => {
      if (!order.activity) return;

      const activity: ActivityFromOrder = {
        orderId: order.id,
        activityId: order.activityId,
        activityTitle: order.activity.title,
        activityBanner: order.activity.banner?.url,
        startDate: order.activity.startDate?.value,
        endDate: order.activity.endDate?.value,
        orderStatus: order.status,
        orderTotal: order.total,
        orderDate: order.date,
      };

      const activityStartDate = order.activity.startDate?.value
        ? new Date(order.activity.startDate.value)
        : null;

      if (activityStartDate && activityStartDate >= now) {
        upcoming.push(activity);
      } else {
        past.push(activity);
      }
    });

    // Sort upcoming by start date (earliest first)
    upcoming.sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return dateA - dateB;
    });

    // Sort past by start date (most recent first)
    past.sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return dateB - dateA;
    });

    return { upcoming, past };
  }, [ordersResponse?.orders]);

  // Group activities by activityId
  const groupedActivities = useMemo(() => {
    const upcoming = processedActivities.upcoming;
    const past = processedActivities.past;

    const groupByActivity = (activities: ActivityFromOrder[]): GroupedActivity[] => {
      const grouped = activities.reduce((acc, activity) => {
        if (!acc[activity.activityId]) {
          acc[activity.activityId] = {
            activityId: activity.activityId,
            activityTitle: activity.activityTitle,
            activityBanner: activity.activityBanner,
            startDate: activity.startDate,
            endDate: activity.endDate,
            orders: [],
            orderCount: 0,
            totalAmount: 0,
          };
        }
        acc[activity.activityId].orders.push(activity);
        acc[activity.activityId].orderCount += 1;
        acc[activity.activityId].totalAmount += activity.orderTotal;
        return acc;
      }, {} as Record<string, GroupedActivity>);

      return Object.values(grouped);
    };

    return {
      upcoming: groupByActivity(upcoming),
      past: groupByActivity(past),
    };
  }, [processedActivities]);

  return {
    upcoming: processedActivities.upcoming,
    past: processedActivities.past,
    groupedUpcoming: groupedActivities.upcoming,
    groupedPast: groupedActivities.past,
    isLoading,
    error,
    refetch,
    isRefetching,
    totalOrders: ordersResponse?.total ?? 0,
  };
}

export function useMyUpcomingActivities() {
  const { upcoming, isLoading, error, refetch, isRefetching } =
    useMyActivities();
  console.log('🚀 ~ useMyUpcomingActivities ~ upcoming:', upcoming);
  return {
    data: upcoming,
    isLoading,
    error,
    refetch,
    isRefetching,
  };
}

export function useMyPastActivities() {
  const { past, isLoading, error, refetch, isRefetching } = useMyActivities();
  console.log('🚀 ~ useMyPastActivities ~ past:', past);
  return {
    data: past,
    isLoading,
    error,
    refetch,
    isRefetching,
  };
}
