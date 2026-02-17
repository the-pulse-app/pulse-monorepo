import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MapPin,
  Calendar as CalendarIcon,
  Users,
  MoreHorizontal,
  Clock,
  DollarSign,
  TrendingUp,
  Trash2,
  Share2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityData {
  id: string;
  title?: string;
  category?: { name?: string } | string;
  status?: string;
  price?: string;
  location?: {
    name?: string;
    address?: string;
  };
  date?: string;
  startDate?: string;
  endDate?: string;
  participants?: string;
  rating?: number;
  banner?: string;
  summary?: {
    participantCount?: number;
    totalRevenue?: number;
    occupationPercentage?: number;
    approvedOrdersCount?: number;
  };
  categoryId?: string;
}

interface ActivityCardProps {
  activity: ActivityData;
  onViewDetails?: (activityId: string) => void;
  onManage?: (activityId: string) => void;
  onShare?: (activityId: string) => void;
  onDelete?: (activityId: string) => void;
  onClick?: () => void;
  variant?: 'vertical' | 'horizontal';
}

export function ActivityCard({
  activity,
  onViewDetails,
  onManage,
  onShare,
  onDelete,
  onClick,
  variant = 'vertical',
}: ActivityCardProps) {
  const hasMenuActions = Boolean(onDelete || onShare);
  if (variant === 'horizontal') {
    return (
      <ActivityCardHorizontal
        activity={activity}
        onClick={onClick || (() => onViewDetails?.(activity.id))}
      />
    );
  }

  return (
    <Card key={activity.id} className="overflow-hidden" onClick={onClick}>
      <CardContent className="p-0">
        {/* Image with overlay */}
        <div className="relative h-48 bg-muted">
          <img
            src={activity.banner}
            alt={activity.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 left-3">
            <Badge variant="secondary">
              {typeof activity.category === 'string'
                ? activity.category
                : activity.category?.name || 'Sin categoría'}
            </Badge>
          </div>
          {hasMenuActions && (
            <div className="absolute top-3 right-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onShare && (
                    <DropdownMenuItem
                      onClick={(event) => {
                        event.stopPropagation();
                        onShare(activity.id);
                      }}
                    >
                      <Share2 className="mr-2 h-4 w-4" />
                      Compartir
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={(event) => {
                        event.stopPropagation();
                        onDelete(activity.id);
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Eliminar
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
            <h3 className="text-white font-semibold text-lg leading-tight">
              {activity.title}
            </h3>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-4 space-y-3">
          {/* Status and Price */}
          <div className="flex items-center justify-between">
            <Badge
              variant={
                activity.status === 'active' || activity.status === 'Activa'
                  ? 'default'
                  : 'secondary'
              }
            >
              {activity.status === 'active' ? 'Activo' : activity.status}
            </Badge>
            <span className="text-xl font-bold">
              {activity.price ||
                (activity.summary?.totalRevenue
                  ? `$${activity.summary.totalRevenue.toLocaleString('es-AR')}`
                  : '$0')}
            </span>
          </div>

          {/* Location */}
          <div className="flex items-center text-muted-foreground">
            <MapPin className="h-4 w-4 mr-2" />
            <span className="text-sm">
              {activity.location?.name ||
                activity.location?.address ||
                'Sin ubicación'}
            </span>
          </div>

          {/* Date */}
          <div className="flex items-center text-muted-foreground">
            <CalendarIcon className="h-4 w-4 mr-2" />
            <span className="text-sm">
              {activity.date ||
                (activity.startDate
                  ? new Date(activity.startDate).toLocaleDateString('es-AR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Sin fecha')}
            </span>
          </div>

          {/* Participants */}
          <div className="flex items-center text-muted-foreground">
            <Users className="h-4 w-4 mr-2" />
            <span className="text-sm">
              {activity.participants || activity.summary?.participantCount || 0}{' '}
              participantes
            </span>
          </div>

          {/* Action Buttons */}
          {(onViewDetails || onManage) && (
            <div className="flex gap-3 pt-2">
              {onViewDetails && (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetails(activity.id);
                  }}
                >
                  Ver Detalles
                </Button>
              )}
              {onManage && (
                <Button
                  className="flex-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    onManage(activity.id);
                  }}
                >
                  Gestionar
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Horizontal variant for table-like display
function ActivityCardHorizontal({
  activity,
  onClick,
}: {
  activity: ActivityData;
  onClick?: () => void;
}) {
  const formattedDate = activity.startDate
    ? new Date(activity.startDate).toLocaleDateString('es-AR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Sin fecha';

  const formattedTime = activity.startDate
    ? new Date(activity.startDate).toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <Card
      className={cn(
        'hover:shadow-md transition-all cursor-pointer overflow-hidden',
        'hover:scale-[1.002] hover:bg-accent/5 group',
      )}
      onClick={onClick}
    >
      <div className="flex items-stretch">
        {/* Image strip on the left */}
        {activity.banner ? (
          <div className="relative w-32 flex-shrink-0">
            <img
              src={String(activity.banner)}
              alt={activity.title || ''}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/20" />
          </div>
        ) : (
          <div className="w-32 flex-shrink-0 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <CalendarIcon className="h-8 w-8 text-primary/40" />
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 flex items-center p-4">
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-base leading-tight truncate group-hover:text-primary transition-colors">
                    {activity.title || 'Sin título'}
                  </h3>
                  <Badge
                    variant={
                      activity.status === 'active' ? 'default' : 'secondary'
                    }
                    className={cn(
                      'flex-shrink-0 text-xs px-2 py-0.5',
                      activity.status === 'active'
                        ? 'bg-green-100 text-green-800 hover:bg-green-100'
                        : '',
                    )}
                  >
                    {activity.status === 'active' ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formattedDate}</span>
                    {formattedTime && (
                      <span className="text-xs">• {formattedTime}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">
                      {activity.location?.name ||
                        activity.location?.address ||
                        'Sin ubicación'}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground sm:hidden">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-foreground">
                      {activity.summary?.participantCount || 0}
                    </span>
                    <span className="text-xs max-[520px]:hidden">
                      participantes
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp
                      className={cn(
                        'h-4 w-4',
                        (activity.summary?.occupationPercentage || 0) >= 75
                          ? 'text-green-600'
                          : (activity.summary?.occupationPercentage || 0) >= 50
                            ? 'text-yellow-600'
                            : 'text-muted-foreground',
                      )}
                    />
                    <span
                      className={cn(
                        'font-semibold',
                        (activity.summary?.occupationPercentage || 0) >= 75
                          ? 'text-green-600'
                          : (activity.summary?.occupationPercentage || 0) >= 50
                            ? 'text-yellow-600'
                            : 'text-muted-foreground',
                      )}
                    >
                      {(activity.summary?.occupationPercentage || 0).toFixed(1)}
                      %
                    </span>
                    <span className="text-xs max-[520px]:hidden">
                      ocupación
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <span className="font-semibold text-primary">
                      {(activity.summary?.totalRevenue || 0).toLocaleString(
                        'es-AR',
                      )}
                    </span>
                    <span className="text-xs max-[520px]:hidden">ingresos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="hidden sm:flex items-center gap-4 flex-shrink-0 pl-4 border-l">
            <div className="text-center">
              <div className="flex items-center gap-1 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="font-semibold">
                  {activity.summary?.participantCount || 0}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                participantes
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp
                  className={cn(
                    'h-4 w-4',
                    (activity.summary?.occupationPercentage || 0) >= 75
                      ? 'text-green-600'
                      : (activity.summary?.occupationPercentage || 0) >= 50
                        ? 'text-yellow-600'
                        : 'text-muted-foreground',
                  )}
                />
                <span
                  className={cn(
                    'font-semibold',
                    (activity.summary?.occupationPercentage || 0) >= 75
                      ? 'text-green-600'
                      : (activity.summary?.occupationPercentage || 0) >= 50
                        ? 'text-yellow-600'
                        : 'text-muted-foreground',
                  )}
                >
                  {(activity.summary?.occupationPercentage || 0).toFixed(1)}%
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">ocupación</p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 text-sm">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="font-semibold text-primary">
                  {(activity.summary?.totalRevenue || 0).toLocaleString(
                    'es-AR',
                  )}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">ingresos</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ActivityCardSkeleton({
  variant = 'vertical',
}: {
  variant?: 'vertical' | 'horizontal';
}) {
  if (variant === 'horizontal') {
    return (
      <Card className="overflow-hidden">
        <div className="flex items-stretch">
          {/* Image skeleton */}
          <Skeleton className="w-32 h-20 flex-shrink-0" />

          <div className="flex-1 flex items-center p-4">
            {/* Main content skeleton */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>

            {/* Stats skeleton */}
            <div className="flex items-center gap-4 flex-shrink-0 pl-4 border-l">
              <div className="text-center">
                <Skeleton className="h-4 w-12 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
              <div className="text-center">
                <Skeleton className="h-4 w-12 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
              <div className="text-center">
                <Skeleton className="h-4 w-16 mb-1" />
                <Skeleton className="h-3 w-12" />
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        {/* Image skeleton */}
        <div className="relative h-48 bg-muted">
          <Skeleton className="w-full h-full" />
          <div className="absolute top-3 left-3">
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="absolute top-3 right-3">
            <Skeleton className="h-8 w-8 rounded" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
            <Skeleton className="h-6 w-3/4 bg-white/20" />
          </div>
        </div>

        {/* Card Content skeleton */}
        <div className="p-4 space-y-3">
          {/* Status and Price skeleton */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-12" />
          </div>

          {/* Location skeleton */}
          <div className="flex items-center space-x-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-32" />
          </div>

          {/* Date skeleton */}
          <div className="flex items-center space-x-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-24" />
          </div>

          {/* Participants skeleton */}
          <div className="flex items-center space-x-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-28" />
          </div>

          {/* Rating skeleton */}
          <div className="flex items-center space-x-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-20" />
          </div>

          {/* Action Buttons skeleton */}
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 flex-1" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
