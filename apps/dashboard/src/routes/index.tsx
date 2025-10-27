import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '../pages/Dashboard';

export const Route = createFileRoute('/')({
  component: () => <div>Hello World</div>,
});
