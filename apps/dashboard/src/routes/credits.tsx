import { createFileRoute } from '@tanstack/react-router';

import { MoveRouteGuard } from '@/components/RoleGuard';
import { Credits } from '@/pages/Credits';

export const Route = createFileRoute('/credits')({
  component: () => (
    <MoveRouteGuard>
      <Credits />
    </MoveRouteGuard>
  ),
});
