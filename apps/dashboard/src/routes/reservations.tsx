import { createFileRoute } from '@tanstack/react-router';
import { Reservations } from '../pages/Reservations';

export const Route = createFileRoute('/reservations')({
  component: Reservations,
});
