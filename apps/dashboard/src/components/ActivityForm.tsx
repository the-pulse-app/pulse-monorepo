import { useState, useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  useActivityAdminControllerCreateActivity,
  useActivityAdminControllerUpdateActivity,
  useCategoryControllerFindAllCategories,
  useActivityTypeControllerFindAllActivityTypes,
  useUploadsControllerUploadImage,
} from '@pulse/api-client/react';
// Status types for API compatibility (matching Prisma enum)
type ActivityStatus = 'draft' | 'active' | 'paused' | 'cancelled';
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
import { GoogleMapPreview } from '@/components/ui/google-map';
import {
  ImageCropper,
  type FileWithPreview,
  type CropConstraints,
} from '@/components/ui/image-crop';
import { Upload, X, Plus, Loader2, ArrowLeft, ArrowRight } from 'lucide-react';
import { ScheduleBuilder } from './ScheduleBuilder';
import { ScheduleDisplay } from './ScheduleDisplay';
import { ScheduleButton } from './ScheduleButton';
import { useScheduleIntegration } from '@/hooks/useScheduleIntegration';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Info } from 'lucide-react';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/api-error';
import { LocationPicker } from './ui/location-picker';

interface LocationData {
  name?: { [key: string]: unknown };
  address: string;
  latitude: number;
  longitude: number;
}

interface ActivityFormData {
  id?: string;
  banner: string; // Changed from 'image' to 'banner' to match schema
  images: string[];
  title: string;
  categoryId: string; // Changed from 'category' to 'categoryId' to match schema
  activityTypeId: string; // Added activity type field
  date: Date; // Added date field to match schema
  startDate: Date;
  endDate: Date;
  location?: LocationData;
  locationName?: string; // Added location name field
  description: string;
  requiresDocumentation: boolean;
  status: string;
  requiredItems: string[];
  includedItems: string[];
  badge?: string; // Added badge field to match schema
  highlighted?: boolean; // Added highlighted field to match schema
}

const statuses = [
  { value: 'draft', label: 'Borrador' },
  { value: 'active', label: 'Activa' },
  { value: 'paused', label: 'Pausada' },
  { value: 'cancelled', label: 'Cancelada' },
];

interface ActivityFormProps {
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<ActivityFormData>;
}

export function ActivityForm({
  onSubmit,
  onCancel,
  initialData,
}: ActivityFormProps) {
  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const hasToastedCategoriesError = useRef(false);
  const hasToastedActivityTypesError = useRef(false);

  // Get categories from API
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useCategoryControllerFindAllCategories();

  // Get activity types from API
  const {
    data: activityTypesData,
    isLoading: activityTypesLoading,
    error: activityTypesError,
  } = useActivityTypeControllerFindAllActivityTypes();

  const createActivityMutation = useActivityAdminControllerCreateActivity();
  const updateActivityMutation = useActivityAdminControllerUpdateActivity();
  const uploadImageMutation = useUploadsControllerUploadImage();

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
    };
  }, [selectedFile]);

  useEffect(() => {
    if (categoriesError && !hasToastedCategoriesError.current) {
      hasToastedCategoriesError.current = true;
      toast.error('Error al cargar las categorías', {
        description:
          getApiErrorMessage(categoriesError) ||
          'No se pudieron cargar las categorías. Inténtalo de nuevo.',
      });
    }
    if (!categoriesError) {
      hasToastedCategoriesError.current = false;
    }
  }, [categoriesError]);

  useEffect(() => {
    console.log('🚀 ~ ActivityForm ~ activityTypesError:', activityTypesError);
    if (activityTypesError && !hasToastedActivityTypesError.current) {
      hasToastedActivityTypesError.current = true;
      toast.error('Error al cargar los tipos de actividad', {
        description:
          getApiErrorMessage(activityTypesError) ||
          'No se pudieron cargar los tipos de actividad. Inténtalo de nuevo.',
      });
    }
    if (!activityTypesError) {
      hasToastedActivityTypesError.current = false;
    }
  }, [activityTypesError]);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ActivityFormData>({
    defaultValues: {
      banner: initialData?.banner || '',
      images:
        initialData?.images && initialData.images.length > 0
          ? initialData.images
          : initialData?.banner
            ? [initialData.banner]
            : [],
      title: initialData?.title || '',
      categoryId: initialData?.categoryId || '',
      activityTypeId: initialData?.activityTypeId || '',
      date: initialData?.date ? new Date(initialData.date) : new Date(),
      startDate: initialData?.startDate
        ? new Date(initialData.startDate)
        : undefined,
      endDate: initialData?.endDate ? new Date(initialData.endDate) : undefined,
      location: initialData?.location,
      locationName: initialData?.locationName || '',
      description: initialData?.description || '',
      requiresDocumentation: initialData?.requiresDocumentation || false,
      status: initialData?.status || 'draft',
      requiredItems: initialData?.requiredItems || [],
      includedItems: initialData?.includedItems || [],
      badge: initialData?.badge,
      highlighted: initialData?.highlighted || false,
    },
  });

  const imagesValue = watch('images');
  const requiredItems = watch('requiredItems');
  const includedItems = watch('includedItems');
  const locationValue = watch('location');

  const mapCenter =
    locationValue?.latitude && locationValue?.longitude
      ? { lat: locationValue.latitude, lng: locationValue.longitude }
      : null;
  const locationQuery =
    mapCenter && locationValue
      ? `${locationValue.latitude},${locationValue.longitude}`
      : locationValue?.address || '';
  const mapsLinkUrl = locationQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        locationQuery,
      )}`
    : null;

  // Schedule integration
  const {
    scheduleData,
    showScheduleBuilder,
    setShowScheduleBuilder,
    handleScheduleSave,
    handleScheduleRemove,
    persistScheduleForActivity,
    getScheduleBuilderInitialData,
    isScheduleActive,
    isCreatingSchedule,
    isDeletingSchedule,
  } = useScheduleIntegration({
    activityId: initialData?.id,
    setValue,
    watch,
  });

  // Utility functions
  const isBlobUrl = (url: string): boolean => url.startsWith('blob:');
  const isDataUrl = (url: string): boolean => url.startsWith('data:');

  const blobUrlToFile = async (
    blobUrl: string,
    fileName: string = 'image.jpg',
  ): Promise<File> => {
    const response = await fetch(blobUrl);
    const blob = await response.blob();
    return new File([blob], fileName, { type: blob.type });
  };

  const dataUrlToFile = (
    dataUrl: string,
    fileName: string = 'image.jpg',
  ): File => {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], fileName, { type: mime });
  };

  // Image crop constraints - set aspect ratio for activity banners
  const cropConstraints: CropConstraints = {
    minWidth: 400,
    minHeight: 200,
    maxWidth: 1200,
    maxHeight: 1000,
    aspectRatio: 2, // 2:1 aspect ratio for banners
    fixedRatio: true,
  };

  const addItem = (type: 'required' | 'included', item: string) => {
    if (!item.trim()) return;

    const currentItems = getValues(
      type === 'required' ? 'requiredItems' : 'includedItems',
    );
    if (!currentItems.includes(item.trim())) {
      setValue(type === 'required' ? 'requiredItems' : 'includedItems', [
        ...currentItems,
        item.trim(),
      ]);
    }
  };

  const removeItem = (type: 'required' | 'included', index: number) => {
    const currentItems = getValues(
      type === 'required' ? 'requiredItems' : 'includedItems',
    );
    const updated = currentItems.filter((_, i) => i !== index);
    setValue(type === 'required' ? 'requiredItems' : 'includedItems', updated);
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (5MB = 5 * 1024 * 1024 bytes)
      if (file.size > 5 * 1024 * 1024) {
        const errorMessage =
          'El archivo es demasiado grande. El tamaño máximo es 5MB.';
        setUploadError(errorMessage);
        toast.error('No se pudo cargar la imagen', {
          description: errorMessage,
        });
        return;
      }

      // Create FileWithPreview
      const preview = URL.createObjectURL(file);
      const fileWithPreview = Object.assign(file, {
        preview,
      }) as FileWithPreview;

      setSelectedFile(fileWithPreview);
      setDialogOpen(true);
    }
  };

  const handleImageCrop = (croppedImageUrl: string) => {
    const currentImages = getValues('images');
    if (currentImages.length >= 8) {
      setUploadError('Puedes cargar hasta 8 imágenes.');
      setDialogOpen(false);
      return;
    }
    const nextImages = [...currentImages, croppedImageUrl];
    setValue('images', nextImages);
    setValue('banner', nextImages[0] || '');
    clearErrors('images');
    clearErrors('banner');
    setDialogOpen(false);
    if (selectedFile) {
      URL.revokeObjectURL(selectedFile.preview);
    }
    setSelectedFile(null);
  };

  const removeGalleryImage = (index: number) => {
    const nextImages = getValues('images').filter(
      (_, currentIndex) => currentIndex !== index,
    );
    setValue('images', nextImages);
    setValue('banner', nextImages[0] || '');
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    const currentImages = [...getValues('images')];
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= currentImages.length) return;
    [currentImages[index], currentImages[nextIndex]] = [
      currentImages[nextIndex],
      currentImages[index],
    ];
    setValue('images', currentImages);
    setValue('banner', currentImages[0] || '');
  };

  const handleFormSubmit = async (data: ActivityFormData) => {
    if (isSubmitting || isUploading) return;
    if (!data.images?.length) {
      setError('images', {
        type: 'required',
        message: 'Debes agregar al menos una imagen',
      });
      return;
    }

    let hasShownErrorToast = false;
    const showErrorToast = (
      title: string,
      error?: unknown,
      fallbackDescription?: string,
    ) => {
      const description = getApiErrorMessage(error) ?? fallbackDescription;
      hasShownErrorToast = true;
      setUploadError(description || title);
      toast.error(title, {
        description: description || title,
      });
    };

    try {
      setIsSubmitting(true);
      setUploadError(null);

      const uploadedImages: string[] = [];
      setIsUploading(true);
      for (let index = 0; index < data.images.length; index++) {
        const image = data.images[index];
        if (isBlobUrl(image) || isDataUrl(image)) {
          let file: File;
          if (isBlobUrl(image)) {
            file = await blobUrlToFile(
              image,
              `activity-image-${index + 1}.jpg`,
            );
          } else {
            file = dataUrlToFile(image, `activity-image-${index + 1}.jpg`);
          }
          const uploadResult = await uploadImageMutation.mutateAsync({
            data: { file },
          });
          uploadedImages.push(uploadResult.publicUrl || '');
        } else {
          uploadedImages.push(image);
        }
      }
      setIsUploading(false);
      setValue('images', uploadedImages);

      const bannerUrl = uploadedImages[0] ?? data.banner ?? '';
      setValue('banner', bannerUrl);

      const activityData = {
        title: data.title,
        categoryId: data.categoryId,
        activityTypeId: data.activityTypeId,
        date: data.date?.toISOString(),
        startDate: data.startDate?.toISOString(),
        endDate: data.endDate?.toISOString(),
        description: data.description,
        location: data.location,
        locationName: data.locationName,
        banner: bannerUrl,
        images: uploadedImages,
        requiresDocumentation: data.requiresDocumentation,
        status: data.status as ActivityStatus,
        requiredItems: data.requiredItems,
        includedItems: data.includedItems,
        badge: data.badge,
        highlighted: data.highlighted,
      };

      let activityId: string;

      if (initialData?.id) {
        await updateActivityMutation.mutateAsync({
          id: initialData.id,
          data: {
            ...activityData,
            status: data.status as ActivityStatus,
          },
        });
        activityId = initialData.id;
      } else {
        const createResult = await createActivityMutation.mutateAsync({
          data: {
            ...activityData,
            status: data.status as ActivityStatus,
            organizerId: '', // This will be overridden by the backend
          },
        });
        activityId = createResult.activity.id as string;
      }

      // // Create schedule after activity is saved (if schedule data exists)
      if (scheduleData) {
        await persistScheduleForActivity(activityId, scheduleData);
      }

      await onSubmit();
    } catch (error) {
      console.error('Error submitting activity form:', error);
      if (!hasShownErrorToast) {
        showErrorToast(
          'Error al guardar la actividad',
          error,
          'No se pudo guardar la actividad. Inténtalo de nuevo.',
        );
      }
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  return (
    <TooltipProvider>
      <Card className="border-0 shadow-none">
        <CardHeader>
          <CardTitle>
            {initialData ? 'Editar Actividad' : 'Crear Nueva Actividad'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Upload Error Display */}
            {uploadError && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <p className="text-sm text-destructive">{uploadError}</p>
              </div>
            )}
            {/* Image Upload */}
            <div className="space-y-2">
              <Label htmlFor="image">Galería de Imágenes (máx. 8)</Label>
              <input
                type="hidden"
                {...register('banner', {
                  required: 'El banner de la actividad es requerido',
                })}
              />
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground/50" />
                  <div className="mt-4">
                    <Label
                      htmlFor="image-upload"
                      className="cursor-pointer text-primary hover:text-primary/80"
                    >
                      Agregar imagen
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      PNG, JPG, GIF hasta 5MB
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Las imágenes grandes se recortarán automáticamente
                    </p>
                  </div>
                </div>
              </div>

              {!!imagesValue?.length && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {imagesValue.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="relative border rounded-lg p-2 space-y-2"
                    >
                      <img
                        src={image}
                        alt={`Imagen ${index + 1}`}
                        className="w-full h-32 object-cover rounded"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-muted-foreground">
                          {index === 0
                            ? 'Principal (banner)'
                            : `Imagen ${index + 1}`}
                        </span>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => moveGalleryImage(index, -1)}
                            disabled={isSubmitting || index === 0}
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => moveGalleryImage(index, 1)}
                            disabled={
                              isSubmitting || index === imagesValue.length - 1
                            }
                          >
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            onClick={() => removeGalleryImage(index)}
                            disabled={isSubmitting}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  void handleImageUpload(event);
                }}
                className="hidden"
                disabled={isSubmitting || imagesValue.length >= 8}
              />
              {(errors.images || errors.banner) && (
                <p className="text-sm text-destructive">
                  {errors.images?.message || errors.banner?.message}
                </p>
              )}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                {...register('title', { required: 'El título es requerido' })}
                placeholder="Ej. Maratón de Buenos Aires 2024"
                disabled={isSubmitting}
              />
              {errors.title && (
                <p className="text-sm text-destructive">
                  {errors.title.message}
                </p>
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
                disabled={isSubmitting}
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
                name="categoryId"
                control={control}
                rules={{ required: 'La categoría es requerida' }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoriesLoading ? (
                        <SelectItem value="loading" disabled>
                          Cargando categorías...
                        </SelectItem>
                      ) : (
                        categoriesData?.categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        )) || []
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categoryId && (
                <p className="text-sm text-destructive">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            {/* Activity Type */}
            <div className="space-y-2">
              <Label>Tipo de Actividad</Label>
              <Controller
                name="activityTypeId"
                control={control}
                rules={{ required: 'El tipo de actividad es requerido' }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un tipo de actividad" />
                    </SelectTrigger>
                    <SelectContent>
                      {activityTypesLoading ? (
                        <SelectItem value="loading" disabled>
                          Cargando tipos de actividad...
                        </SelectItem>
                      ) : (
                        activityTypesData?.activityTypes?.map(
                          (activityType) => (
                            <SelectItem
                              key={activityType.id}
                              value={activityType.id}
                            >
                              {activityType.name}
                            </SelectItem>
                          ),
                        )
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.activityTypeId && (
                <p className="text-sm text-destructive">
                  {errors.activityTypeId.message}
                </p>
              )}
            </div>

            {/* Date Range */}
            {!isScheduleActive && (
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
                        disabled={isSubmitting}
                        timeValue={
                          field.value && field.value instanceof Date
                            ? field.value.toLocaleTimeString('en-GB')
                            : '09:00:00'
                        }
                        onTimeChange={(time) => {
                          const [hours, minutes, seconds] = time
                            .split(':')
                            .map(Number);
                          if (field.value && field.value instanceof Date) {
                            const newDate = new Date(field.value);
                            newDate.setHours(hours, minutes, seconds || 0);
                            field.onChange(newDate);
                          } else {
                            // If no date is set, create a new date with the selected time
                            const newDate = new Date();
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
                        disabled={isSubmitting}
                        timeValue={
                          field.value && field.value instanceof Date
                            ? field.value.toLocaleTimeString('en-GB')
                            : '18:00:00'
                        }
                        onTimeChange={(time) => {
                          const [hours, minutes, seconds] = time
                            .split(':')
                            .map(Number);
                          if (field.value && field.value instanceof Date) {
                            const newDate = new Date(field.value);
                            newDate.setHours(hours, minutes, seconds || 0);
                            field.onChange(newDate);
                          } else {
                            // If no date is set, create a new date with the selected time
                            const newDate = new Date();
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
            )}

            {/* Schedule Display */}
            {scheduleData && (
              <ScheduleDisplay
                scheduleData={scheduleData}
                onRemove={handleScheduleRemove}
                isRemoving={isDeletingSchedule}
                disabled={isSubmitting}
              />
            )}

            {/* Schedule Builder Button */}
            <ScheduleButton
              hasSchedule={isScheduleActive}
              onClick={() => setShowScheduleBuilder(true)}
              disabled={isSubmitting || isCreatingSchedule}
            />

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Ubicación</Label>
              <Controller
                name="location"
                control={control}
                rules={{ required: 'La ubicación es requerida' }}
                render={({ field }) => (
                  <LocationPicker
                    value={field.value?.address || ''}
                    onChange={() => {
                      // This is called when user types, we only update address if we have full location data
                    }}
                    onLocationChange={(location) => {
                      if (location) {
                        field.onChange({
                          name: location?.display_name?.split(',')?.[0] || '', // Use first part as name
                          address: location.display_name,
                          latitude: parseFloat(location.lat),
                          longitude: parseFloat(location.lon),
                        });
                      } else {
                        field.onChange(undefined);
                      }
                    }}
                    placeholder="Buscar ubicación..."
                    id="location"
                    disabled={isSubmitting}
                  />
                )}
              />
              {errors.location && (
                <p className="text-sm text-destructive">
                  {errors.location.message}
                </p>
              )}
            </div>
            {mapCenter && (
              <div className="space-y-2">
                <GoogleMapPreview center={mapCenter} height={192} />
                {mapsLinkUrl && (
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0 text-primary"
                    onClick={() => window.open(mapsLinkUrl, '_blank')}
                  >
                    Ver en Google Maps
                  </Button>
                )}
              </div>
            )}

            {/* Location Name */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="locationName">Nombre de ubicación</Label>
                <Tooltip delayDuration={200}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center"
                    >
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="z-[9999]">
                    <p className="max-w-xs">
                      Este nombre se mostrará en la aplicación como el lugar
                      donde se realiza la actividad
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="locationName"
                {...register('locationName')}
                placeholder="Ej. Parque Central, Estadio Nacional"
                disabled={isSubmitting}
              />
              {errors.locationName && (
                <p className="text-sm text-destructive">
                  {errors.locationName.message}
                </p>
              )}
            </div>

            {/* Materials Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Required Materials */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Items Requerido</Label>

                {/* Add new required item input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Ej. Zapatillas propias."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const input = e.currentTarget;
                        addItem('required', input.value);
                        input.value = '';
                      }
                    }}
                    className="flex-1"
                    disabled={isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      const input =
                        e.currentTarget.parentElement?.querySelector('input');
                      if (input) {
                        addItem('required', input.value);
                        input.value = '';
                      }
                    }}
                    disabled={isSubmitting}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {/* Display required materials */}
                {requiredItems.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground">
                      Items que debe traer el participante:
                    </div>
                    <ul className="space-y-1">
                      {requiredItems.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-center justify-between text-sm bg-muted/50 rounded px-3 py-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                            <span>{item}</span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem('required', index)}
                            className="h-6 w-6 p-0 hover:bg-destructive/10"
                            disabled={isSubmitting}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Included Materials */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Items Incluido</Label>

                {/* Add new included item input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Ej. Remera sin estampa."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const input = e.currentTarget;
                        addItem('included', input.value);
                        input.value = '';
                      }
                    }}
                    className="flex-1"
                    disabled={isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      const input =
                        e.currentTarget.parentElement?.querySelector('input');
                      if (input) {
                        addItem('included', input.value);
                        input.value = '';
                      }
                    }}
                    disabled={isSubmitting}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {/* Display included materials */}
                {includedItems.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground">
                      Items Incluidos:
                    </div>
                    <ul className="space-y-1">
                      {includedItems.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-center justify-between text-sm bg-muted/50 rounded px-3 py-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                            <span>{item}</span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem('included', index)}
                            className="h-6 w-6 p-0 hover:bg-destructive/10"
                            disabled={isSubmitting}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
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
                    disabled={isSubmitting}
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
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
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
                disabled={isSubmitting || isUploading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={isSubmitting || isUploading}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Subiendo imagen...
                  </>
                ) : isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {initialData ? 'Actualizando...' : 'Creando...'}
                  </>
                ) : (
                  `${initialData ? 'Actualizar' : 'Crear'} Actividad`
                )}
              </Button>
            </div>
          </form>

          {/* Image Crop Modal */}
          {selectedFile && (
            <ImageCropper
              selectedFile={selectedFile}
              dialogOpen={dialogOpen}
              setDialogOpen={setDialogOpen}
              setSelectedFile={setSelectedFile}
              onCrop={handleImageCrop}
              aspect={cropConstraints.aspectRatio || 2}
            />
          )}

          {/* Schedule Builder Modal */}
          {showScheduleBuilder && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="max-h-[90vh] overflow-y-auto max-w-[90vw] w-full">
                <ScheduleBuilder
                  initialData={getScheduleBuilderInitialData()}
                  onSave={handleScheduleSave}
                  onCancel={() => setShowScheduleBuilder(false)}
                  isSubmitting={isSubmitting || isCreatingSchedule}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
