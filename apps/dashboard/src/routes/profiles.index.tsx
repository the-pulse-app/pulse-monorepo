import { createFileRoute } from '@tanstack/react-router';
import { Profiles } from '@/pages/Profiles';

type ProfilesSearch = {
  page?: number;
  query?: string;
};

export const Route = createFileRoute('/profiles/')({
  validateSearch: (search): ProfilesSearch => {
    const page = Number(search.page);

    return {
      page: Number.isFinite(page) && page > 0 ? page : 1,
      query: typeof search.query === 'string' ? search.query : undefined,
    };
  },
  component: Profiles,
});
