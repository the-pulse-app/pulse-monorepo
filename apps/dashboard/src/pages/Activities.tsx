import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  MapPin,
  Calendar as CalendarIcon,
  Users,
  Star,
  Plus,
  Search,
  MoreHorizontal,
  Expand,
  Loader2,
} from 'lucide-react';
import { ActivityForm } from '@/components/ActivityForm';
import { useAuth } from '@/contexts/AuthContext';
import { useProfileControllerGetMyProfile } from '@pulse/api-client/react';
import {
  useActivityAdminControllerFindActivitiesByOrganizer,
  useActivityAdminControllerCreateActivity,
} from '@pulse/api-client/react';

export function Activities() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Get current user profile
  const {
    data: profileData,
    isLoading: profileLoading,
    error: profileError,
  } = useProfileControllerGetMyProfile();

  // Get organizer activities
  const {
    data: activitiesData,
    isLoading: activitiesLoading,
    error: activitiesError,
    refetch: refetchActivities,
  } = useActivityAdminControllerFindActivitiesByOrganizer();

  // Create activity mutation
  const createActivityMutation = useActivityAdminControllerCreateActivity();

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user && !profileLoading) {
      navigate({ to: '/' });
    }
  }, [user, profileLoading, navigate]);

  // Redirect if not an organizer
  useEffect(() => {
    if (profileData && profileData.type !== 'organizer') {
      navigate({ to: '/dashboard' });
    }
  }, [profileData, navigate]);

  const handleCreateClick = () => {
    if (isMobile) {
      navigate({ to: '/activities/new' });
    } else {
      setIsPopoverOpen(true);
    }
  };

  const handleExpandClick = () => {
    setIsPopoverOpen(false);
    navigate({ to: '/activities/new' });
  };

  const handleFormSubmit = async (data: any) => {
    try {
      await createActivityMutation.mutateAsync({
        data: {
          title: data.title,
          categoryId: data.category,
          date: data.startDate,
          startDate: data.startDate,
          endDate: data.endDate,
          description: data.description,
          location: data.location,
          banner: data.image,
          requiresDocumentation: data.requiresDocumentation,
          status: data.status,
          requiredItems: data.requiredItems,
          includedItems: data.includedItems,
          organizerId: profileData?.id || '', // This will be overridden by the backend
        },
      });

      // Refresh activities list
      await refetchActivities();

      setIsPopoverOpen(false);
    } catch (error) {
      console.error('Error creating activity:', error);
    }
  };

  const handleFormCancel = () => {
    setIsPopoverOpen(false);
  };

  // Map API data to UI format
  const activities =
    activitiesData?.activities?.map((activity: any) => ({
      id: activity.id,
      title: activity.title,
      category: activity.category?.name || 'Sin categoría',
      status:
        activity.status === 'published'
          ? 'Activa'
          : activity.status === 'draft'
            ? 'Borrador'
            : activity.status === 'cancelled'
              ? 'Cancelada'
              : 'Completada',
      price: '$0', // Price will come from sellables later
      location: activity.location || 'Sin ubicación',
      date: new Date(activity.startDate).toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      participants: '0/0', // Will be calculated from sellables
      rating: 0, // Will be calculated from reviews later
      image:
        activity.banner ||
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=200&fit=crop&crop=center',
    })) || [];

  // Show loading state
  if (profileLoading || activitiesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Cargando actividades...</span>
      </div>
    );
  }

  // Show error state
  if (profileError || activitiesError) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Error al cargar las actividades</p>
        <Button onClick={() => refetchActivities()} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Actividades</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestiona tus actividades
          </p>
        </div>
        {isMobile ? (
          <Button onClick={handleCreateClick}>
            <Plus className="h-4 w-4 mr-2" />
            Crear Actividad
          </Button>
        ) : (
          <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
              <Button onClick={handleCreateClick}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Actividad
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[95vw] max-w-[600px] p-0 max-h-[90vh] overflow-y-auto"
              side="bottom"
              align="end"
            >
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 z-10"
                  onClick={handleExpandClick}
                >
                  <Expand className="h-4 w-4" />
                </Button>
                <ActivityForm
                  onSubmit={handleFormSubmit}
                  onCancel={handleFormCancel}
                />
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
      {/* Search and Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input placeholder="Buscar carrera..." className="pl-10" />
        </div>
        <Select defaultValue="all">
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Todos los Estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los Estados</SelectItem>
            <SelectItem value="active">Activa</SelectItem>
            <SelectItem value="upcoming">Próxima</SelectItem>
            <SelectItem value="draft">Borrador</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {/* Activity Cards */}
      <div className="grid grid-cols-1  lg:grid-cols-2 xl:grid-cols-4 gap-4 max-w-[100em] mx-auto">
        {activities.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  No tienes actividades aún
                </h3>
                <p className="text-muted-foreground">
                  Crea tu primera actividad para comenzar
                </p>
              </div>
              <Button onClick={handleCreateClick}>
                <Plus className="w-4 h-4 mr-2" />
                Crear actividad
              </Button>
            </div>
          </div>
        ) : (
          activities.map((activity) => (
            <Card key={activity.id} className="overflow-hidden">
              <CardContent className="p-0">
                {/* Image with overlay */}
                <div className="relative h-48 bg-muted">
                  <img
                    src={activity.image}
                    alt={activity.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="secondary">{activity.category}</Badge>
                  </div>
                  <div className="absolute top-3 right-3">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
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
                      variant={
                        activity.status === 'Activa' ? 'default' : 'secondary'
                      }
                    >
                      {activity.status}
                    </Badge>
                    <span className="text-xl font-bold">{activity.price}</span>
                  </div>

                  {/* Location */}
                  <div className="flex items-center text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span className="text-sm">{activity.location}</span>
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
                    <span className="text-sm">
                      {activity.rating} valoración
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        navigate({ to: `/activities/${activity.id}` })
                      }
                    >
                      Ver Detalles
                    </Button>
                    <Button className="flex-1">Gestionar</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
