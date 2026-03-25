import { createFileRoute } from '@tanstack/react-router';
import { MoveRouteGuard } from '@/components/RoleGuard';
import { Move } from '@/pages/Move';

export const Route = createFileRoute('/move')({
  component: () => (
    <MoveRouteGuard>
      <Move />
    </MoveRouteGuard>
  ),
});
