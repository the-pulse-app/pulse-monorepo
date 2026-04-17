import { createFileRoute } from '@tanstack/react-router';

import { Emails } from '@/pages/Emails';

export const Route = createFileRoute('/emails')({
  component: Emails,
});
