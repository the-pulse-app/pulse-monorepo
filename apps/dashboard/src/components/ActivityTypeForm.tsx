import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  useActivityTypeAdminControllerCreateActivityType,
  useActivityTypeAdminControllerUpdateActivityType,
} from '@pulse/api-client/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ActivityTypeFormData {
  id?: string;
  name: string;
}

interface ActivityTypeFormProps {
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<ActivityTypeFormData>;
}

export function ActivityTypeForm({
  onSubmit,
  onCancel,
  initialData,
}: ActivityTypeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createActivityTypeMutation = useActivityTypeAdminControllerCreateActivityType({
    mutation: {
      onSuccess: () => {
        toast.success('Tipo de actividad creado exitosamente', {
          description: 'El tipo de actividad ha sido añadido al sistema.',
        });
      },
      onError: (error) => {
        toast.error('Error al crear el tipo de actividad', {
          description: 'Ha ocurrido un error al crear el tipo de actividad. Inténtalo de nuevo.',
        });
      },
    },
  });

  const updateActivityTypeMutation = useActivityTypeAdminControllerUpdateActivityType({
    mutation: {
      onSuccess: () => {
        toast.success('Tipo de actividad actualizado exitosamente', {
          description: 'Los cambios han sido guardados.',
        });
      },
      onError: (error) => {
        toast.error('Error al actualizar el tipo de actividad', {
          description: 'Ha ocurrido un error al actualizar el tipo de actividad. Inténtalo de nuevo.',
        });
      },
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ActivityTypeFormData>({
    defaultValues: {
      name: initialData?.name || '',
    },
  });


  const handleFormSubmit = async (data: ActivityTypeFormData) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const activityTypeData = {
        name: data.name,
      };

      if (initialData?.id) {
        await updateActivityTypeMutation.mutateAsync({
          id: initialData.id,
          data: activityTypeData,
        });
      } else {
        await createActivityTypeMutation.mutateAsync({
          data: activityTypeData,
        });
      }
      await onSubmit();
    } catch (error) {
      // Error handling is done by the mutation hooks with toasts
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <CardTitle>
          {initialData ? 'Editar Tipo de Actividad' : 'Crear Nuevo Tipo de Actividad'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Submit Error Display */}
          {submitError && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <p className="text-sm text-destructive">{submitError}</p>
            </div>
          )}

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              {...register('name', { required: 'El nombre es requerido' })}
              placeholder="Ej. Clases Grupales"
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>



          {/* Form Actions */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {initialData ? 'Actualizando...' : 'Creando...'}
                </>
              ) : (
                `${initialData ? 'Actualizar' : 'Crear'} Tipo de Actividad`
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}