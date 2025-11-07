import { createFileRoute } from '@tanstack/react-router';
import { Scanner } from '../pages/Scanner';

export const Route = createFileRoute('/$activityId/scanner')({
  component: Scanner,
});