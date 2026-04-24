import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { PageHeader } from '@/components/PageHeader';
import { Plus, Search, Expand } from 'lucide-react';
import { ActivityForm } from '@/components/ActivityForm';
import { ActivityCard, ActivityCardSkeleton } from '@/components/ActivityCard';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { copyToClipboard } from '@/utils/clipboard';

import {
  useActivityAdminControllerFindActivitiesByOrganizer,
  useActivityAdminControllerDeleteActivity,
} from '@pulse/api-client/react';

type EditableActivity = {
  id: string;
  title?: string;
  category?: string;
  description?: string;
  banner?: string;
  date?: string;
  location?: string | { name?: string; address?: string };
  status?: string;
  isHidden?: boolean;
  badge?: string;
  summary?: {
    approvedOrdersCount?: number;
    participantCount?: number;
    totalRevenue?: number;
  };
};

type MutationErrorLike = {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
};

export function Activities() {
  const navigate = useNavigate();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] =
    useState<EditableActivity | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Get organizer activities
  const {
    data: activitiesData,
    isPending: activitiesPending,
    error: activitiesError,
    refetch: refetchActivities,
  } = useActivityAdminControllerFindActivitiesByOrganizer();

  const deleteActivityMutation = useActivityAdminControllerDeleteActivity({
    mutation: {
      onSuccess: async () => {
        toast.success('Actividad eliminada', {
          description: 'La actividad ha sido eliminada exitosamente.',
        });
        await refetchActivities();
      },
      onError: (error: unknown) => {
        const mutationError = error as MutationErrorLike;
        const message =
          mutationError?.response?.data?.message ||
          'No se pudo eliminar la actividad. Inténtalo de nuevo.';
        toast.error('Error al eliminar la actividad', {
          description: Array.isArray(message) ? message.join(', ') : message,
        });
      },
    },
  });

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  type OrganizerActivity = NonNullable<
    NonNullable<typeof activitiesData>['activities']
  >[number];

  // Map API data to UI format
  const mappedActivities =
    activitiesData?.activities?.map((activity: OrganizerActivity) => ({
      id: activity.id,
      title: activity.title,
      category: activity.category?.name || 'Sin categoría',
      status: activity.status,
      isHidden: activity.isHidden,
      price: `$${(activity.summary?.totalRevenue || 0).toLocaleString('es-AR')}`,
      location: activity.location || 'Sin ubicación',
      date: new Date(activity.startDate).toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      participants: `${activity.summary?.participantCount || 0}`,
      rating: 0, // Will be calculated from reviews later
      banner:
        activity.banner ||
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=200&fit=crop&crop=center',
      // Pass through the summary data for the card to use
      summary: activity.summary,
    })) || [];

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

  const handleFormSubmit = async () => {
    // Refresh activities list
    await refetchActivities();
    setIsPopoverOpen(false);
  };

  const handleFormCancel = () => {
    setIsPopoverOpen(false);
  };

  const handleDeleteActivity = async (activityId: string) => {
    const activityToDelete = mappedActivities.find(
      (activity) => activity.id === activityId,
    );

    if ((activityToDelete?.summary?.approvedOrdersCount || 0) > 0) {
      toast.error('No se puede eliminar la actividad', {
        description: 'La actividad tiene órdenes vendidas.',
      });
      return;
    }

    if (confirm('¿Estás seguro de que quieres eliminar esta actividad?')) {
      try {
        await deleteActivityMutation.mutateAsync({ id: activityId });
        await refetchActivities();
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleShareActivity = (activityId: string) => {
    const baseUrl = import.meta.env.VITE_APP_URL || 'http://localhost:8081';
    const activityUrl = `${baseUrl}/activity/${activityId}`;

    copyToClipboard(activityUrl)
      .then(() =>
        toast.success('Link copiado', {
          description: 'Envíalo a quien quieras invitar',
        }),
      )
      .catch(() => toast.error('No se pudo copiar el link'));
  };

  // Show error state
  if (activitiesError) {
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
      <PageHeader
        title="Actividades"
        description="Gestiona tus actividades."
        actions={
          isMobile ? (
            <Button onClick={handleCreateClick}>
              <Plus className="mr-2 h-4 w-4" />
              Crear Actividad
            </Button>
          ) : (
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <Button onClick={handleCreateClick}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Actividad
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="max-h-[80vh] w-[95vw] max-w-[600px] overflow-y-auto p-0"
                side="top"
                align="end"
              >
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-2 z-10"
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
          )
        }
      />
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
        {activitiesPending ? (
          // Show skeleton cards while loading
          Array.from({ length: 3 }).map((_, index) => (
            <ActivityCardSkeleton key={index} />
          ))
        ) : mappedActivities.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  No tenés actividades aún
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
          mappedActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onViewDetails={(activityId) =>
                navigate({ to: `/activities/${activityId}` })
              }
              onManage={(activityId) => {
                const activityToEdit = mappedActivities.find(
                  (a) => a.id === activityId,
                );
                if (activityToEdit) {
                  setEditingActivity(activityToEdit);
                  setIsEditDialogOpen(true);
                }
              }}
              onEdit={(activityId) => {
                const activityToEdit = mappedActivities.find(
                  (a) => a.id === activityId,
                );
                if (activityToEdit) {
                  setEditingActivity(activityToEdit);
                  setIsEditDialogOpen(true);
                }
              }}
              onDelete={handleDeleteActivity}
              onShare={handleShareActivity}
            />
          ))
        )}
      </div>

      {/* Edit Activity Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Actividad</DialogTitle>
          </DialogHeader>
          {editingActivity && (
            <ActivityForm
              initialData={{
                id: editingActivity.id,
                title: editingActivity.title,
                categoryId: editingActivity.category, // Assuming this maps to categoryId
                description: editingActivity.description || '',
                banner: editingActivity.banner,
                date: new Date(editingActivity.date),
                startDate: new Date(editingActivity.date), // You may need to adjust this
                endDate: new Date(editingActivity.date), // You may need to adjust this
                location: editingActivity.location,
                status: editingActivity.status,
                requiresDocumentation: false, // Default value, adjust as needed
                requiredItems: [], // Default value, adjust as needed
                includedItems: [], // Default value, adjust as needed
                badge: editingActivity.badge,
                highlighted: false, // Default value, adjust as needed
              }}
              onSubmit={async () => {
                setIsEditDialogOpen(false);
                setEditingActivity(null);
                // Optionally refetch activities data
                window.location.reload(); // Simple refresh for now
              }}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setEditingActivity(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
