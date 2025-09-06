import { useForm, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { LocationPicker } from '@/components/ui/location-picker';
import { Upload, X } from 'lucide-react';

interface ActivityFormData {
  image: string;
  title: string;
  category: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
  location: string;
  description: string;
  requiresDocumentation: boolean;
  status: string;
}

const categories = [
  'Triatlón',
  'Running',
  'Ciclismo',
  'Natación',
  'Montañismo',
  'Crossfit',
  'Otros',
];

const statuses = [
  { value: 'draft', label: 'Borrador' },
  { value: 'active', label: 'Activa' },
  { value: 'upcoming', label: 'Próxima' },
  { value: 'completed', label: 'Completada' },
  { value: 'cancelled', label: 'Cancelada' },
];

interface ActivityFormProps {
  onSubmit: (data: ActivityFormData) => void;
  onCancel: () => void;
  initialData?: Partial<ActivityFormData>;
}

export function ActivityForm({
  onSubmit,
  onCancel,
  initialData,
}: ActivityFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ActivityFormData>({
    defaultValues: {
      image: initialData?.image || '',
      title: initialData?.title || '',
      category: initialData?.category || '',
      startDate: initialData?.startDate,
      endDate: initialData?.endDate,
      location: initialData?.location || '',
      description: initialData?.description || '',
      requiresDocumentation: initialData?.requiresDocumentation || false,
      status: initialData?.status || 'draft',
    },
  });

  const imageValue = watch('image');

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (1MB = 1024 * 1024 bytes)
      if (file.size > 1024 * 1024) {
        alert('El archivo es demasiado grande. El tamaño máximo es 1MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        setValue('image', imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setValue('image', '');
  };

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <CardTitle>
          {initialData ? 'Editar Actividad' : 'Crear Nueva Actividad'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image">Banner de la Actividad</Label>
            {imageValue ? (
              <div className="relative">
                <img
                  src={imageValue}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={removeImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground/50" />
                  <div className="mt-4">
                    <Label
                      htmlFor="image-upload"
                      className="cursor-pointer text-primary hover:text-primary/80"
                    >
                      Haz clic para subir una imagen
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      PNG, JPG, GIF hasta 1MB
                    </p>
                  </div>
                </div>
              </div>
            )}
            <Input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              {...register('title', { required: 'El título es requerido' })}
              placeholder="Ej. Maratón de Buenos Aires 2024"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              {...register('description', {
                required: 'La descripción es requerida',
              })}
              placeholder="Describe los detalles de la actividad..."
              rows={4}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Categoría</Label>
            <Controller
              name="category"
              control={control}
              rules={{ required: 'La categoría es requerida' }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category && (
              <p className="text-sm text-destructive">
                {errors.category.message}
              </p>
            )}
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Controller
                name="startDate"
                control={control}
                rules={{ required: 'La fecha de inicio es requerida' }}
                render={({ field }) => (
                  <DatePicker
                    date={field.value}
                    onSelect={field.onChange}
                    placeholder="Seleccionar"
                    label="Fecha de Inicio"
                    id="start-date"
                    showTime={true}
                    timeValue={
                      field.value
                        ? field.value.toLocaleTimeString('en-GB')
                        : '09:00:00'
                    }
                    onTimeChange={(time) => {
                      if (field.value) {
                        const [hours, minutes, seconds] = time
                          .split(':')
                          .map(Number);
                        const newDate = new Date(field.value);
                        newDate.setHours(hours, minutes, seconds || 0);
                        field.onChange(newDate);
                      }
                    }}
                  />
                )}
              />
              {errors.startDate && (
                <p className="text-sm text-destructive">
                  {errors.startDate.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Controller
                name="endDate"
                control={control}
                rules={{ required: 'La fecha de fin es requerida' }}
                render={({ field }) => (
                  <DatePicker
                    date={field.value}
                    onSelect={field.onChange}
                    placeholder="Seleccionar"
                    label="Fecha de Fin"
                    id="end-date"
                    showTime={true}
                    timeValue={
                      field.value
                        ? field.value.toLocaleTimeString('en-GB')
                        : '18:00:00'
                    }
                    onTimeChange={(time) => {
                      if (field.value) {
                        const [hours, minutes, seconds] = time
                          .split(':')
                          .map(Number);
                        const newDate = new Date(field.value);
                        newDate.setHours(hours, minutes, seconds || 0);
                        field.onChange(newDate);
                      }
                    }}
                  />
                )}
              />
              {errors.endDate && (
                <p className="text-sm text-destructive">
                  {errors.endDate.message}
                </p>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Ubicación</Label>
            <Controller
              name="location"
              control={control}
              rules={{ required: 'La ubicación es requerida' }}
              render={({ field }) => (
                <LocationPicker
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Buscar ubicación..."
                  id="location"
                />
              )}
            />
            {errors.location && (
              <p className="text-sm text-destructive">
                {errors.location.message}
              </p>
            )}
          </div>

          {/* Requires Documentation */}
          <div className="flex items-center space-x-2">
            <Controller
              name="requiresDocumentation"
              control={control}
              render={({ field }) => (
                <Switch
                  id="requires-documentation"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="requires-documentation">
              Requiere documentación médica
            </Label>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label>Estado</Label>
            <Controller
              name="status"
              control={control}
              rules={{ required: 'El estado es requerido' }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un estado" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.status && (
              <p className="text-sm text-destructive">
                {errors.status.message}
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
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1">
              {initialData ? 'Actualizar' : 'Crear'} Actividad
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
