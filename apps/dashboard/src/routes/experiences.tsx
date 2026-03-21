import { createFileRoute } from '@tanstack/react-router';

import { AdminRouteGuard } from '@/components/RoleGuard';
import { Experiences } from '@/pages/Experiences';

export const Route = createFileRoute('/experiences')({
  component: () => (
    <AdminRouteGuard>
      <Experiences />
    </AdminRouteGuard>
  ),
});
