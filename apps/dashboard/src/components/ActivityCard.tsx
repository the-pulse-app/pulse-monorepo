import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  MapPin,
  Calendar as CalendarIcon,
  Users,
  Star,
  MoreHorizontal,
} from 'lucide-react';

interface ActivityCardProps {
  activity: {
    id: string;
    title: string;
    category: string;
    status: string;
    price: string;
    location: {
      address: string;
    };
    date: string;
    participants: string;
    rating: number;
    banner: string; // Changed from 'image' to 'banner'
  };
  onViewDetails: (activityId: string) => void;
  onManage: (activityId: string) => void;
  onMenuClick?: (activityId: string) => void;
}

export function ActivityCard({
  activity,
  onViewDetails,
  onManage,
  onMenuClick,
}: ActivityCardProps) {
  return (
    <Card key={activity.id} className="overflow-hidden">
      <CardContent className="p-0">
        {/* Image with overlay */}
        <div className="relative h-48 bg-muted">
          <img
            src={activity.banner}
            alt={activity.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 left-3">
            <Badge variant="secondary">{activity.category}</Badge>
          </div>
          <div className="absolute top-3 right-3">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onMenuClick?.(activity.id)}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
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
              variant={activity.status === 'Activa' ? 'default' : 'secondary'}
            >
              {activity.status}
            </Badge>
            <span className="text-xl font-bold">{activity.price}</span>
          </div>

          {/* Location */}
          <div className="flex items-center text-muted-foreground">
            <MapPin className="h-4 w-4 mr-2" />
            <span className="text-sm">{activity.location.address}</span>
          </div>

          {/* Date */}
          <div className="flex items-center text-muted-foreground">
            <CalendarIcon className="h-4 w-4 mr-2" />
            <span className="text-sm">{activity.date}</span>
          </div>

          {/* Participants */}
          <div className="flex items-center text-muted-foreground">
            <Users className="h-4 w-4 mr-2" />
            <span className="text-sm">
              {activity.participants} participantes
            </span>
          </div>

          {/* Rating */}
          <div className="flex items-center text-muted-foreground">
            <Star className="h-4 w-4 mr-2" />
            <span className="text-sm">{activity.rating} valoración</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onViewDetails(activity.id)}
            >
              Ver Detalles
            </Button>
            <Button className="flex-1" onClick={() => onManage(activity.id)}>
              Gestionar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ActivityCardSkeleton() {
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
