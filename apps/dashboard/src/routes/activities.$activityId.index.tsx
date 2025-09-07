import { createFileRoute } from '@tanstack/react-router';
import { ActivityDetails } from '../pages/ActivityDetails';

export const Route = createFileRoute('/activities/$activityId/')({
  component: ActivityDetails,
});
