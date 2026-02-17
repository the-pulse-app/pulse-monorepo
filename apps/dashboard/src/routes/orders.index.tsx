import { createFileRoute } from '@tanstack/react-router';
import { Orders } from '../pages/Orders';

type OrdersSearch = {
  page?: number;
  limit?: number;
  search?: string;
  activityId?: string;
  status?: string | string[];
  startDate?: string;
  endDate?: string;
  orderId?: string;
};

export const Route = createFileRoute('/orders/')({
  validateSearch: (search): OrdersSearch => {
    const page = Number(search.page);
    const limit = Number(search.limit);

    return {
      page: Number.isFinite(page) && page > 0 ? page : 1,
      limit: Number.isFinite(limit) && limit > 0 ? limit : 20,
      search: typeof search.search === 'string' ? search.search : undefined,
      activityId:
        typeof search.activityId === 'string' ? search.activityId : undefined,
      status:
        Array.isArray(search.status) ||
        typeof search.status === 'string'
          ? (search.status as string | string[])
          : undefined,
      startDate:
        typeof search.startDate === 'string' ? search.startDate : undefined,
      endDate: typeof search.endDate === 'string' ? search.endDate : undefined,
      orderId: typeof search.orderId === 'string' ? search.orderId : undefined,
    };
  },
  component: Orders,
});
