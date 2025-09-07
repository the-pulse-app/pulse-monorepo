import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ActivityForm } from '@/components/ActivityForm';
import { ArrowLeft } from 'lucide-react';
import { getActivityById, transformActivityForForm } from '@/lib/mockData';

export function ActivityEdit() {
  const params = useParams({ from: '/activities/$activityId/edit' });
  const navigate = useNavigate();

  // Get the activity data based on the activityId from URL params
  const activity = getActivityById(params.activityId);

  // If activity not found, redirect back to activities list
  if (!activity) {
    navigate({ to: '/activities' });
    return null;
  }

  // Transform the activity data for the form
  const initialData = transformActivityForForm(activity);

  const handleBack = () => {
    navigate({ to: `/activities/${params.activityId}` });
  };

  const handleSubmit = (data: any) => {
    // In a real app, this would update the activity via API
    console.log('Updating activity:', data);

    // Navigate back to activity details after successful update
    navigate({ to: `/activities/${params.activityId}` });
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
