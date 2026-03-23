import {
  useActivityControllerFindUpcomingActivities,
  type ActivityResponseDto,
} from '@pulse/api-client/react';
import { useLocation } from '@tanstack/react-router';

import { PageHeader } from '@/components/PageHeader';
import { CardContent } from '@/components/ui/card';
import {
  formatEntryDate,
  getExperienceCapacity,
  getExperienceCredits,
} from '@/lib/employer-move';
import { SurfaceCard } from './shared';

function ExperienceCard({ activity }: { activity: ActivityResponseDto }) {
  const credits = getExperienceCredits(activity);
  const capacity = getExperienceCapacity(activity);

  return (
    <SurfaceCard className="overflow-hidden rounded-[1.6rem]">
      <div className="relative aspect-[16/9] overflow-hidden">
        {activity.banner ? (
          <img
            src={activity.banner}
            alt={activity.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_top_left,rgba(215,255,58,0.14),transparent_25%),linear-gradient(180deg,#131313,#0a0a0a)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
        {activity.badge ? (
          <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/50 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
            {activity.badge}
          </span>
        ) : null}
      </div>

      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">{activity.title}</h3>
            <p className="mt-1 text-xs text-white/45">
              {activity.locationName ||
                activity.location?.name ||
                'Ubicación por confirmar'}
            </p>
          </div>
          <span className="text-xs text-white/45">
            {formatEntryDate(activity.startDate)}
          </span>
        </div>

        <p className="mt-4 line-clamp-2 text-sm text-white/55">
          {activity.description || 'Experiencia próxima disponible en Pulse.'}
        </p>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
              {credits !== null
                ? `${credits} créditos por ticket`
                : 'Créditos a definir'}
            </p>
            <p className="text-[11px] text-white/45">
              {activity.sellables.length} opciones disponibles
            </p>
          </div>
          <p className="text-[11px] font-medium text-white/45">
            {capacity !== null
              ? `${capacity} cupos visibles`
              : 'Capacidad no informada'}
          </p>
        </div>
      </CardContent>
    </SurfaceCard>
  );
}

export function Experiences() {
  const location = useLocation();
  const upcomingQuery = useActivityControllerFindUpcomingActivities(undefined, {
    query: {
      staleTime: 1000 * 60 * 2,
    },
  });

  const activities = upcomingQuery.data?.activities ?? [];

  return (
    <div className="space-y-6">
      <PageHeader pathname={location.pathname} />

      {upcomingQuery.isPending ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SurfaceCard key={index} className="rounded-[1.6rem]">
              <CardContent className="p-5">
                <div className="h-52 rounded-[1.2rem] bg-white/5" />
              </CardContent>
            </SurfaceCard>
          ))}
        </div>
      ) : activities.length ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {activities.map((activity) => (
            <ExperienceCard key={activity.id} activity={activity} />
          ))}
        </div>
      ) : (
        <SurfaceCard className="rounded-[1.6rem]">
          <CardContent className="p-6 text-sm text-white/55">
            No hay experiencias próximas disponibles en este momento.
          </CardContent>
        </SurfaceCard>
      )}
    </div>
  );
}
