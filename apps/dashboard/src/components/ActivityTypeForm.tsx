import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  useActivityTypeAdminControllerCreateActivityType,
  useActivityTypeAdminControllerUpdateActivityType,
} from '@pulse/api-client/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface ActivityTypeFormData {
  id?: string;
  name: string;
  description?: string;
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

  const createActivityTypeMutation = useActivityTypeAdminControllerCreateActivityType();
  const updateActivityTypeMutation = useActivityTypeAdminControllerUpdateActivityType();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ActivityTypeFormData>({
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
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
      setSubmitError('Error al procesar el formulario');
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

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Describe el tipo de actividad..."
              rows={3}
              disabled={isSubmitting}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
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