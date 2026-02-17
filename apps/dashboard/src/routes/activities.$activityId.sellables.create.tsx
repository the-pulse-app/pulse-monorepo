import { createFileRoute } from '@tanstack/react-router';
import { SellableCreate } from '@/pages/SellableCreate';

export const Route = createFileRoute(
  '/activities/$activityId/sellables/create',
)({
  validateSearch: (search: Record<string, unknown>) => ({
    sellableId:
      typeof search.sellableId === 'string' ? search.sellableId : undefined,
  }),
  component: SellableCreate,
});
