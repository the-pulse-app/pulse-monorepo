import { createFileRoute } from '@tanstack/react-router';
import { ActivityTypes } from '@/pages/ActivityTypes';

export const Route = createFileRoute('/activity-types/')({
  component: ActivityTypes,
});