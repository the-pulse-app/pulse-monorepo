import { createFileRoute } from '@tanstack/react-router';
import { ProfileDetail } from '@/pages/ProfileDetail';

export const Route = createFileRoute('/profiles/$profileId')({
  component: RouteComponent,
});

function RouteComponent() {
  return <ProfileDetail mode="edit" />;
}
