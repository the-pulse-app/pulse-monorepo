import { useState, useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  useActivityAdminControllerCreateActivity,
  useActivityAdminControllerResolveMapUrl,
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
import type { ScheduleData } from './ScheduleBuilder';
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
import {
  getImageUploadErrorMessage,
  normalizeImageForUpload,
  urlToFile,
} from '@/lib/image-upload';
import { useLocalDraft } from '@/hooks/useLocalDraft';

interface LocationData {
  name?: string | { [key: string]: unknown };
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
  isHidden: boolean;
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

interface ActivityFormDraft {
  values: Partial<ActivityFormData> & {
    category?: string;
    activityType?: string;
  };
  scheduleData?: {
    type: 'multiple' | 'recurring';
    name?: string;
    description?: string;
    occurrences?: Array<{
      startDate: string;
      endDate: string;
      maxOccupancy: number;
    }>;
    recurrencePattern?: 'daily' | 'weekly' | 'monthly';
    recurrenceStart?: string;
    recurrenceEnd?: string;
    recurrenceConfig?: {
      weeklyTimeRanges?: Array<{
        dayOfWeek: number;
        startTime: string;
        endTime: string;
      }>;
      interval?: number;
      daysOfWeek?: number[];
      dayOfMonth?: number;
      weekOfMonth?: number;
      dayOfWeek?: number;
      startTime?: string;
      endTime?: string;
      maxOccurrences?: number;
      endDate?: string;
      maxOccupancy?: number;
    };
  };
}

const isBlobUrl = (url: string): boolean => url.startsWith('blob:');
const isDataUrl = (url: string): boolean => url.startsWith('data:');

const fileToDataUrl = async (file: Blob): Promise<string> =>
  await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

const serializeScheduleData = (
  schedule: ScheduleData | null,
): ActivityFormDraft['scheduleData'] | undefined => {
  if (!schedule) return undefined;

  return {
    ...schedule,
    occurrences: schedule.occurrences?.map((occurrence) => ({
      ...occurrence,
      startDate: occurrence.startDate.toISOString(),
      endDate: occurrence.endDate.toISOString(),
    })),
    recurrenceStart: schedule.recurrenceStart?.toISOString(),
    recurrenceEnd: schedule.recurrenceEnd?.toISOString(),
    recurrenceConfig: schedule.recurrenceConfig
      ? {
          ...schedule.recurrenceConfig,
          endDate: schedule.recurrenceConfig.endDate?.toISOString(),
        }
      : undefined,
  };
};

const deserializeScheduleData = (
  schedule?: ActivityFormDraft['scheduleData'],
): ScheduleData | null => {
  if (!schedule) return null;

  return {
    ...schedule,
    occurrences: schedule.occurrences?.map((occurrence) => ({
      ...occurrence,
      startDate: new Date(occurrence.startDate),
      endDate: new Date(occurrence.endDate),
    })),
    recurrenceStart: schedule.recurrenceStart
      ? new Date(schedule.recurrenceStart)
      : undefined,
    recurrenceEnd: schedule.recurrenceEnd
      ? new Date(schedule.recurrenceEnd)
      : undefined,
    recurrenceConfig: schedule.recurrenceConfig
      ? {
          ...schedule.recurrenceConfig,
          endDate: schedule.recurrenceConfig.endDate
            ? new Date(schedule.recurrenceConfig.endDate)
            : undefined,
        }
      : undefined,
  } as ScheduleData;
};

const buildDefaultValues = (
  initialData?: Partial<ActivityFormData>,
): ActivityFormData => ({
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
  isHidden: initialData?.isHidden || false,
});

const normalizeLocationLabel = (value?: string | null): string =>
  (value || '').trim().toLocaleLowerCase();

const getLocationLabel = (location?: LocationData | null): string => {
  if (!location) return '';
  if (typeof location.name === 'string' && location.name.trim()) {
    return location.name.trim();
  }
  return location.address?.split(',')[0]?.trim() || '';
};

const shouldSyncLocationName = ({
  currentLocationName,
  previousLocation,
  initialLocationName,
}: {
  currentLocationName?: string | null;
  previousLocation?: LocationData | null;
  initialLocationName?: string | null;
}): boolean => {
  const current = normalizeLocationLabel(currentLocationName);
  if (!current) return true;

  const previousCandidates = [
    getLocationLabel(previousLocation),
    previousLocation?.address,
    initialLocationName,
  ]
    .map(normalizeLocationLabel)
    .filter(Boolean);

  return previousCandidates.includes(current);
};

export function ActivityForm({
  onSubmit,
  onCancel,
  initialData,
}: ActivityFormProps) {
  const draftKey = initialData?.id
    ? `dashboard:activity-form:edit:${initialData.id}`
    : 'dashboard:activity-form:new';
  const activityDraft = useLocalDraft<ActivityFormDraft>(draftKey, {
    version: 1,
    debounceMs: 400,
  });

  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingImageFiles, setPendingImageFiles] = useState<
    Record<string, File>
  >({});
  const [isResolvingMapUrl, setIsResolvingMapUrl] = useState(false);
  const [isDraftHydrated, setIsDraftHydrated] = useState(false);
  const [hydratedDraftSchedule, setHydratedDraftSchedule] =
    useState<ScheduleData | null>(null);
  const pendingImageFilesRef = useRef<Record<string, File>>({});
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
  const resolveMapUrlMutation = useActivityAdminControllerResolveMapUrl();

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
    };
  }, [selectedFile]);

  useEffect(() => {
    pendingImageFilesRef.current = pendingImageFiles;
  }, [pendingImageFiles]);

  useEffect(() => {
    return () => {
      Object.keys(pendingImageFilesRef.current).forEach((previewUrl) => {
        if (isBlobUrl(previewUrl)) {
          URL.revokeObjectURL(previewUrl);
        }
      });
    };
  }, []);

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
    reset,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ActivityFormData>({
    defaultValues: buildDefaultValues(initialData),
  });

  useEffect(() => {
    setIsDraftHydrated(false);
    setHydratedDraftSchedule(null);
    const defaults = buildDefaultValues(initialData);
    const draft = activityDraft.read();
    if (!draft?.values) {
      reset(defaults);
      setIsDraftHydrated(true);
      return;
    }

    const draftValues = draft.values;
    const categoryId =
      draftValues.categoryId ?? draftValues.category ?? defaults.categoryId;
    const activityTypeId =
      draftValues.activityTypeId ??
      draftValues.activityType ??
      defaults.activityTypeId;

    const hydrated = {
      ...defaults,
      ...draftValues,
      categoryId,
      activityTypeId,
      images: (draftValues.images ?? defaults.images ?? []).filter(
        (image): image is string => Boolean(image) && !isBlobUrl(image),
      ),
      date: draftValues.date
        ? new Date(draftValues.date as unknown as string)
        : defaults.date,
      startDate: draftValues.startDate
        ? new Date(draftValues.startDate as unknown as string)
        : defaults.startDate,
      endDate: draftValues.endDate
        ? new Date(draftValues.endDate as unknown as string)
        : defaults.endDate,
    } as ActivityFormData;

    reset(hydrated);
    setHydratedDraftSchedule(deserializeScheduleData(draft.scheduleData));
    setIsDraftHydrated(true);
  }, [activityDraft, initialData, reset]);

  const watchedValues = watch();
  const watchedCategoryId = watch('categoryId');
  const watchedActivityTypeId = watch('activityTypeId');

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

  useEffect(() => {
    if (!isDraftHydrated) {
      return;
    }
    if (scheduleData || !hydratedDraftSchedule) {
      return;
    }

    void handleScheduleSave(hydratedDraftSchedule);
    setHydratedDraftSchedule(null);
  }, [
    handleScheduleSave,
    hydratedDraftSchedule,
    isDraftHydrated,
    scheduleData,
  ]);

  useEffect(() => {
    if (!isDraftHydrated) {
      return;
    }

    const values = watchedValues as ActivityFormData;
    activityDraft.writeDebounced({
      values: {
        ...values,
        categoryId: watchedCategoryId || '',
        activityTypeId: watchedActivityTypeId || '',
        images: (values.images || []).filter((image) => !isBlobUrl(image)),
        banner: values.banner && !isBlobUrl(values.banner) ? values.banner : '',
      },
      scheduleData: serializeScheduleData(scheduleData),
    });
  }, [
    activityDraft,
    isDraftHydrated,
    scheduleData,
    watchedActivityTypeId,
    watchedCategoryId,
    watchedValues,
  ]);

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
    event.currentTarget.value = '';
    if (file) {
      if (!file.type.startsWith('image/')) {
        const errorMessage =
          'Solo se permiten archivos de imagen (PNG, JPG, GIF, WEBP, AVIF).';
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

  const handleImageCrop = async (croppedImage: Blob | File) => {
    try {
      const currentImages = getValues('images');
      if (currentImages.length >= 8) {
        setUploadError('Puedes cargar hasta 8 imágenes.');
        setDialogOpen(false);
        return;
      }

      const normalized = await normalizeImageForUpload(croppedImage, {
        fileName: `activity-image-${Date.now()}.jpg`,
      });
      const previewUrl = await fileToDataUrl(normalized);

      const nextImages = [...currentImages, previewUrl];
      setValue('images', nextImages);
      setValue('banner', nextImages[0] || '');
      setPendingImageFiles((current) => ({
        ...current,
        [previewUrl]: normalized,
      }));
      setUploadError(null);
      clearErrors('images');
      clearErrors('banner');
      setDialogOpen(false);
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      setSelectedFile(null);
    } catch (error) {
      const message = getImageUploadErrorMessage(error);
      setUploadError(message);
      toast.error('No se pudo procesar la imagen', {
        description: message,
      });
    }
  };

  const removeGalleryImage = (index: number) => {
    const currentImages = getValues('images');
    const removedImage = currentImages[index];
    const nextImages = currentImages.filter(
      (_, currentIndex) => currentIndex !== index,
    );

    const pendingFile = pendingImageFiles[removedImage];
    if (pendingFile) {
      setPendingImageFiles((current) => {
        const next = { ...current };
        delete next[removedImage];
        return next;
      });
    }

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

  const handleMapUrlResolve = async (url: string) => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      toast.error('Pegá una URL de Google Maps');
      return;
    }

    try {
      setIsResolvingMapUrl(true);
      const resolved = (await resolveMapUrlMutation.mutateAsync({
        data: { url: trimmedUrl },
      })) as {
        name: string | null;
        address: string;
        latitude: number;
        longitude: number;
        resolvedUrl: string;
      };

      const previousLocation = getValues('location');
      setValue(
        'location',
        {
          name: resolved.name || '',
          address: resolved.address,
          latitude: resolved.latitude,
          longitude: resolved.longitude,
        },
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      );

      const currentLocationName = getValues('locationName');
      const nextLocationName =
        resolved.name || resolved.address.split(',')[0]?.trim() || '';
      if (
        nextLocationName &&
        shouldSyncLocationName({
          currentLocationName,
          previousLocation,
          initialLocationName: initialData?.locationName,
        })
      ) {
        setValue('locationName', nextLocationName, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }

      clearErrors('location');
      toast.success('Ubicación detectada correctamente');
    } catch (error) {
      toast.error('No se pudo resolver la URL de Google Maps', {
        description:
          getApiErrorMessage(error) ||
          'Verifica que la URL sea válida y vuelva a intentar.',
      });
    } finally {
      setIsResolvingMapUrl(false);
    }
  };

  const clearActivityForm = () => {
    const defaults = buildDefaultValues(initialData);
    Object.keys(pendingImageFilesRef.current).forEach((previewUrl) => {
      if (isBlobUrl(previewUrl)) {
        URL.revokeObjectURL(previewUrl);
      }
    });
    setPendingImageFiles({});
    setHydratedDraftSchedule(null);
    setUploadError(null);
    clearErrors();
    reset(defaults);
    activityDraft.clear();
    if (!initialData?.id) {
      void handleScheduleRemove();
    }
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
        const pendingFile = pendingImageFiles[image];
        if (pendingFile) {
          const uploadResult = await uploadImageMutation.mutateAsync({
            data: { file: pendingFile },
          });
          uploadedImages.push(uploadResult.publicUrl || '');
          continue;
        }

        if (isBlobUrl(image) || isDataUrl(image)) {
          const rawFile = await urlToFile(
            image,
            `activity-image-${index + 1}.jpg`,
          );
          const file = await normalizeImageForUpload(rawFile, {
            fileName: `activity-image-${index + 1}.jpg`,
          });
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
      Object.keys(pendingImageFiles).forEach((previewUrl) => {
        if (isBlobUrl(previewUrl)) {
          URL.revokeObjectURL(previewUrl);
        }
      });
      setPendingImageFiles({});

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
        isHidden: data.isHidden,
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

      activityDraft.clear();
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
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>
            {initialData ? 'Editar Actividad' : 'Crear Nueva Actividad'}
          </CardTitle>
          <Button
            type="button"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={clearActivityForm}
            disabled={isSubmitting || isUploading}
          >
            Limpiar formulario
          </Button>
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
              <p className="text-sm text-muted-foreground">
                PNG, JPG, GIF, WEBP o AVIF. Puedes subir imágenes de cualquier
                tamaño, se optimizan automaticamente.
              </p>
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

                {imagesValue.length < 8 && (
                  <Label
                    htmlFor="image-upload"
                    className="cursor-pointer border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 h-full min-h-[208px] flex flex-col items-center justify-center text-center hover:border-primary/40 transition-colors"
                  >
                    <Upload className="h-10 w-10 text-muted-foreground/50" />
                    <span className="mt-3 text-primary">Agregar imagen</span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      Se agregará al final de la galería
                    </span>
                  </Label>
                )}
              </div>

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
                      // User typing only updates picker text; form location is set on selection/URL resolve.
                    }}
                    onLocationChange={(location) => {
                      if (location) {
                        const previousLocation = getValues('location');
                        const nextLocation = {
                          name: location?.display_name?.split(',')?.[0] || '', // Use first part as name
                          address: location.display_name,
                          latitude: parseFloat(location.lat),
                          longitude: parseFloat(location.lon),
                        };
                        field.onChange(nextLocation);

                        const nextLocationName = getLocationLabel(nextLocation);
                        if (
                          nextLocationName &&
                          shouldSyncLocationName({
                            currentLocationName: getValues('locationName'),
                            previousLocation,
                            initialLocationName: initialData?.locationName,
                          })
                        ) {
                          setValue('locationName', nextLocationName, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }
                        clearErrors('location');
                      } else {
                        field.onChange(undefined);
                      }
                    }}
                    onMapsUrlSubmit={async (url) => {
                      await handleMapUrlResolve(url);
                    }}
                    placeholder="Buscar ubicación o pegar URL de Google Maps..."
                    id="location"
                    disabled={isSubmitting}
                    isResolvingMapsUrl={isResolvingMapUrl}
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

            <div className="rounded-lg border border-border/70 bg-muted/30 p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <Label htmlFor="is-hidden">Evento privado</Label>
                  <p className="text-sm text-muted-foreground">
                    Podés compartirlo con link y seguirá habilitado para
                    compras, pero no va a aparecer en Explorar ni en próximos
                    eventos.
                  </p>
                </div>
                <Controller
                  name="isHidden"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      id="is-hidden"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>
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
