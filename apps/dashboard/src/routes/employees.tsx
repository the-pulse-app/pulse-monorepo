import { createFileRoute } from '@tanstack/react-router';

import { AdminRouteGuard } from '@/components/RoleGuard';
import { Employees } from '@/pages/Employees';

export const Route = createFileRoute('/employees')({
  component: () => (
    <AdminRouteGuard>
      <Employees />
    </AdminRouteGuard>
  ),
});
