import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { PageHeader } from '@/components/PageHeader';
import { Plus, Search, Expand, Edit, Trash2, Type } from 'lucide-react';
import { ActivityTypeForm } from '@/components/ActivityTypeForm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

import {
  useActivityTypeControllerFindAllActivityTypes,
  useActivityTypeAdminControllerDeleteActivityType,
} from '@pulse/api-client/react';

export function ActivityTypes() {
  const navigate = useNavigate();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingActivityType, setEditingActivityType] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Get all activity types
  const {
    data: activityTypesData,
    isPending: activityTypesPending,
    error: activityTypesError,
    refetch: refetchActivityTypes,
  } = useActivityTypeControllerFindAllActivityTypes();

  const deleteActivityTypeMutation =
    useActivityTypeAdminControllerDeleteActivityType({
      mutation: {
        onSuccess: () => {
          toast.success('Tipo de actividad eliminado', {
            description: 'El tipo de actividad ha sido eliminado exitosamente.',
          });
        },
        onError: (error) => {
          toast.error('Error al eliminar el tipo de actividad', {
            description:
              'Ha ocurrido un error al eliminar el tipo de actividad. Inténtalo de nuevo.',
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

  // Handle loading errors with toast
  useEffect(() => {
    if (activityTypesError) {
      toast.error('Error al cargar los tipos de actividad', {
        description:
          'Ha ocurrido un error al cargar los tipos de actividad. Verifica tu conexión.',
      });
    }
  }, [activityTypesError]);

  // Map API data to UI format
  const mappedActivityTypes =
    activityTypesData?.activityTypes?.map((activityType: any) => ({
      id: activityType.id,
      name: activityType.name,
    })) || [];

  // Filter activity types based on search term
  const filteredActivityTypes = mappedActivityTypes.filter((activityType) =>
    activityType.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleCreateClick = () => {
    if (isMobile) {
      navigate({ to: '/activity-types/new' });
    } else {
      setIsPopoverOpen(true);
    }
  };

  const handleExpandClick = () => {
    setIsPopoverOpen(false);
    navigate({ to: '/activity-types/new' });
  };

  const handleFormSubmit = async () => {
    // Refresh activity types list
    await refetchActivityTypes();
    setIsPopoverOpen(false);
  };

  const handleFormCancel = () => {
    setIsPopoverOpen(false);
  };

  const handleEditActivityType = (activityType: any) => {
    setEditingActivityType(activityType);
    setIsEditDialogOpen(true);
  };

  const handleDeleteActivityType = async (activityTypeId: string) => {
    if (
      confirm('¿Estás seguro de que quieres eliminar este tipo de actividad?')
    ) {
      try {
        await deleteActivityTypeMutation.mutateAsync({ id: activityTypeId });
        await refetchActivityTypes();
      } catch (error) {
        // Error handling is done by the mutation hook with toast
        console.error('Delete error:', error);
      }
    }
  };

  return (
    <div className="space-y-6 p-4">
      <PageHeader
        title="Tipos de Actividad"
        description="Gestiona los tipos de actividades."
        actions={
          isMobile ? (
            <Button onClick={handleCreateClick}>
              <Plus className="mr-2 h-4 w-4" />
              Crear Tipo
            </Button>
          ) : (
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <Button onClick={handleCreateClick}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Tipo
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
                  <ActivityTypeForm
                    onSubmit={handleFormSubmit}
                    onCancel={handleFormCancel}
                  />
                </div>
              </PopoverContent>
            </Popover>
          )
        }
      />

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar tipo de actividad..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Activity Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-[100em] mx-auto">
        {activityTypesPending ? (
          // Show skeleton cards while loading
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-4" />
                </div>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-6 w-1/2" />
              </CardContent>
            </Card>
          ))
        ) : filteredActivityTypes.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Type className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  {searchTerm
                    ? 'No se encontraron tipos de actividad'
                    : 'No hay tipos de actividad aún'}
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm
                    ? 'Intenta con otro término de búsqueda'
                    : 'Crea tu primer tipo de actividad para comenzar'}
                </p>
              </div>
              {!searchTerm && (
                <Button onClick={handleCreateClick}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear tipo de actividad
                </Button>
              )}
            </div>
          </div>
        ) : (
          filteredActivityTypes.map((activityType) => (
            <Card
              key={activityType.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                      <Type className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {activityType.name}
                      </CardTitle>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Abrir menú</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleEditActivityType(activityType)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          handleDeleteActivityType(activityType.id)
                        }
                        className="text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>

      {/* Edit Activity Type Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Tipo de Actividad</DialogTitle>
          </DialogHeader>
          {editingActivityType && (
            <ActivityTypeForm
              initialData={{
                id: editingActivityType.id,
                name: editingActivityType.name,
              }}
              onSubmit={async () => {
                setIsEditDialogOpen(false);
                setEditingActivityType(null);
                await refetchActivityTypes();
              }}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setEditingActivityType(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
