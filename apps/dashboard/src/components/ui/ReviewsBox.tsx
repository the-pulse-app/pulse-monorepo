import { useEffect, useMemo, useState } from 'react';
import { reviewControllerFind } from '@pulse/api-client/react';
import type { ReviewResponseDto } from '@pulse/api-client';
import { Star } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

type ReviewsBoxProps = {
  activityId: string;
  variant?: 'vertical' | 'horizontal';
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
  const initials = (review.userName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

    return (
    <div className="w-full rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
      <div className="flex items-start gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={review.media?.[0]} alt={review.userName || 'Usuario'} />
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
  variant = 'vertical',
}: ReviewsBoxProps) {
  const [reviews, setReviews] = useState<ReviewResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllReviews, setShowAllReviews] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const response = await reviewControllerFind({ activityId });
        setReviews(response.reviews ?? []);
      } catch (error) {
        console.error('Error loading reviews', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [activityId]);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    if (variant === 'horizontal') return sortedReviews;
    if (showAllReviews) return sortedReviews;
    return sortedReviews.slice(0, 2);
  }, [variant, showAllReviews, sortedReviews]);

  if (loading) {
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
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Reseñas recientes</p>
        {variant === 'vertical' && sortedReviews.length > 2 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => setShowAllReviews((prev) => !prev)}
          >
            {showAllReviews ? 'Ver menos' : 'Ver todas'}
          </Button>
        )}
      </div>

      {variant === 'vertical' && (
        <div className="flex flex-col gap-4">
          {visibleReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}

      {variant === 'horizontal' && (
        <div className="-mx-2 overflow-x-auto px-2">
          <div className="flex min-w-full gap-4 pb-2">
            {sortedReviews.map((review) => (
              <div key={review.id} className="min-w-[260px] max-w-[320px]">
                <ReviewCard review={review} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
