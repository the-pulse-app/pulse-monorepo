import { createFileRoute } from '@tanstack/react-router';

import { AdminRouteGuard } from '@/components/RoleGuard';
import { Credits } from '@/pages/Credits';

export const Route = createFileRoute('/credits')({
  component: () => (
    <AdminRouteGuard>
      <Credits />
    </AdminRouteGuard>
  ),
});
