import { createFileRoute } from '@tanstack/react-router';

import { MoveRouteGuard } from '@/components/RoleGuard';
import { Employees } from '@/pages/Employees';

export const Route = createFileRoute('/employees')({
  component: () => (
    <MoveRouteGuard>
      <Employees />
    </MoveRouteGuard>
  ),
});
