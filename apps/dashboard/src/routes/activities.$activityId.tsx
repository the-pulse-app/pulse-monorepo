import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/activities/$activityId')({
  component: RouteComponent,
});

function RouteComponent() {
  return <Outlet />;
}
