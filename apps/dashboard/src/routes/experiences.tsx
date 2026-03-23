import { createFileRoute } from '@tanstack/react-router';

import { MoveRouteGuard } from '@/components/RoleGuard';
import { Experiences } from '@/pages/Experiences';

export const Route = createFileRoute('/experiences')({
  component: () => (
    <MoveRouteGuard>
      <Experiences />
    </MoveRouteGuard>
  ),
});
