import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '../pages/Dashboard';

type DashboardSearch = {
  mp_oauth?: string;
  reason?: string;
};

export const Route = createFileRoute('/')({
  component: Dashboard,
  validateSearch: (search: Record<string, unknown>): DashboardSearch => ({
    mp_oauth: search.mp_oauth as string | undefined,
    reason: search.reason as string | undefined,
  }),
});
