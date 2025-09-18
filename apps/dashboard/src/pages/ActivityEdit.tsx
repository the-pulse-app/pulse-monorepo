import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ActivityForm } from '@/components/ActivityForm';
import { ArrowLeft, Loader2 } from 'lucide-react';
import {
  useActivityControllerFindActivityById,
  useActivityAdminControllerUpdateActivity,
} from '@pulse/api-client/react';

export function ActivityEdit() {
  const params = useParams({ from: '/activities/$activityId/edit' });
  const navigate = useNavigate();

  // Get the activity data from API
  const {
    data: activity,
    isLoading,
    error,
  } = useActivityControllerFindActivityById(params.activityId);

  // Update activity mutation
  const updateActivityMutation = useActivityAdminControllerUpdateActivity();

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Cargando actividad...</span>
      </div>
    );
  }

  // Show error state or redirect if not found
  if (error || !activity) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Error al cargar la actividad</p>
        <Button
          onClick={() => navigate({ to: '/activities' })}
          className="mt-4"
        >
          Volver a actividades
        </Button>
      </div>
    );
  }

  // Transform the activity data for the form
  const initialData = {
    banner: activity.banner || '',
    title: activity.title || '',
    categoryId: activity.categoryId || '',
    date: activity.date ? new Date(activity.date) : new Date(),
    startDate: activity.startDate ? new Date(activity.startDate) : undefined,
    endDate: activity.endDate ? new Date(activity.endDate) : undefined,
    location: activity.location || undefined,
    description: activity.description || '',
    requiresDocumentation: activity.requiresDocumentation || false,
    status: activity.status || 'draft',
    requiredItems: activity.requiredItems || [],
    includedItems: activity.includedItems || [],
    badge: activity.badge,
    highlighted: activity.highlighted || false,
  };

  const handleBack = () => {
    navigate({ to: `/activities/${params.activityId}` });
  };

  const handleSubmit = async (data: any) => {
    try {
      await updateActivityMutation.mutateAsync({
        id: params.activityId,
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
        },
      });

      // Navigate back to activity details after successful update
      // navigate({ to: `/activities/${params.activityId}` });
    } catch (error) {
      console.error('Error updating activity:', error);
    }
  };

  const handleCancel = () => {
    navigate({ to: `/activities/${params.activityId}` });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-lg leading-tight">
                Editar Actividad
              </h1>
              <p className="text-sm text-muted-foreground">
                Modifica los detalles de tu actividad
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4">
        <ActivityForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          initialData={initialData}
        />
      </div>
    </div>
  );
}
