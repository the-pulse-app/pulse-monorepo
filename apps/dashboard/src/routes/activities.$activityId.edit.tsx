import { createFileRoute } from '@tanstack/react-router';
import { ActivityEdit } from '../pages/ActivityEdit';

export const Route = createFileRoute('/activities/$activityId/edit')({
  component: ActivityEdit,
});
