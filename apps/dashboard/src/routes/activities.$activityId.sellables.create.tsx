import { createFileRoute } from '@tanstack/react-router';
import { SellableCreate } from '@/pages/SellableCreate';

export const Route = createFileRoute(
  '/activities/$activityId/sellables/create',
)({
  component: SellableCreate,
});
