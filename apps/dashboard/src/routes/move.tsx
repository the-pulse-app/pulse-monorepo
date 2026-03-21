import { createFileRoute } from '@tanstack/react-router';
import { AdminRouteGuard } from '@/components/RoleGuard';
import { Move } from '@/pages/Move';

export const Route = createFileRoute('/move')({
  component: () => (
    <AdminRouteGuard>
      <Move />
    </AdminRouteGuard>
  ),
});
