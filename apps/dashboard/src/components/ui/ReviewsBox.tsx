import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reviewControllerFind } from '@pulse/api-client/react';
import type { ReviewResponseDto } from '@pulse/api-client';
import { Star } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../../../../dashboard/src/components/ui/avatar';

type ReviewsBoxProps = {
  activityId: string;
};

function formatTimeAgo(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: es,
  });
}

function ReviewCard({ review }: { review: ReviewResponseDto }) {
  const timeAgo = formatTimeAgo(review.createdAt);
  const avatarUrl =
    (review as ReviewResponseDto & { userAvatarUrl?: string | null })
      .userAvatarUrl ?? undefined;
  const initials = (review.userName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <div className="w-full bg-card p-4 text-card-foreground shadow-sm">
      <div className="flex items-start gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage
            src={avatarUrl}
            alt={review.userName || 'Usuario'}
          />
          <AvatarFallback>{initials || 'U'}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium">
              {review.userName || 'Usuario'}
            </p>
            <span className="text-xs text-muted-foreground">{timeAgo}</span>
          </div>
          <div className="mt-1 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  'h-4 w-4',
                  i < review.rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground/40',
                )}
              />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {review.comment || 'Sin comentario'}
      </p>
    </div>
  );
}

export function ReviewsBox({
  activityId,
}: ReviewsBoxProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['reviews', activityId],
    queryFn: () => reviewControllerFind({ activityId }),
  });

  const reviews = data?.reviews ?? [];

  const sortedReviews = useMemo(() => {
    return [...reviews].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [reviews]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <div className="h-24 w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-24 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  if (sortedReviews.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        No hay reseñas para esta actividad
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <div className="flex flex-col gap-4 pb-2">
          {sortedReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>
    </div>
  );
}
