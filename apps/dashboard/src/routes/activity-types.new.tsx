import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ActivityTypeForm } from '@/components/ActivityTypeForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

function NewActivityType() {
  const navigate = useNavigate();

  const handleSubmit = async () => {
    // Navigate back to activity types list after successful creation
    navigate({ to: '/activity-types' });
  };

  const handleCancel = () => {
    navigate({ to: '/activity-types' });
  };

  return (
    <div className="space-y-6 p-4">
      {/* Header with back button */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: '/activity-types' })}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Crear Nuevo Tipo de Actividad</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Agrega un nuevo tipo de actividad al sistema
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl mx-auto">
        <ActivityTypeForm onSubmit={handleSubmit} onCancel={handleCancel} />
      </div>
    </div>
  );
}

export const Route = createFileRoute('/activity-types/new')({
  component: NewActivityType,
});