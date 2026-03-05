import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  useCategoryAdminControllerCreateCategory,
  useCategoryAdminControllerUpdateCategory,
  useUploadsControllerUploadImage,
} from '@pulse/api-client/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  ImageCropper,
  type FileWithPreview,
  type CropConstraints,
} from '@/components/ui/image-crop';
import { Upload, X, Loader2 } from 'lucide-react';
import {
  getImageUploadErrorMessage,
  normalizeImageForUpload,
  urlToFile,
} from '@/lib/image-upload';

interface CategoryFormData {
  id?: string;
  name: string;
  description?: string;
  banner?: string;
}

interface CategoryFormProps {
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<CategoryFormData>;
}

export function CategoryForm({
  onSubmit,
  onCancel,
  initialData,
}: CategoryFormProps) {
  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingBannerFile, setPendingBannerFile] = useState<File | null>(null);

  const createCategoryMutation = useCategoryAdminControllerCreateCategory();
  const updateCategoryMutation = useCategoryAdminControllerUpdateCategory();
  const uploadImageMutation = useUploadsControllerUploadImage();

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      if (pendingBannerFile && bannerValue?.startsWith('blob:')) {
        URL.revokeObjectURL(bannerValue);
      }
    };
  }, [bannerValue, pendingBannerFile, selectedFile]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormData>({
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
      banner: initialData?.banner || '',
    },
  });

  const bannerValue = watch('banner');

  // Utility functions
  const isBlobUrl = (url: string): boolean => url.startsWith('blob:');
  const isDataUrl = (url: string): boolean => url.startsWith('data:');

  // Image crop constraints - set aspect ratio for category icons
  const cropConstraints: CropConstraints = {
    minWidth: 200,
    minHeight: 200,
    maxWidth: 600,
    maxHeight: 600,
    aspectRatio: 1, // 1:1 aspect ratio for icons
    fixedRatio: true,
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';
    if (file) {
      if (!file.type.startsWith('image/')) {
        setUploadError('Solo se permiten archivos de imagen.');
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
      const normalized = await normalizeImageForUpload(croppedImage, {
        fileName: 'category-banner.jpg',
      });
      const previewUrl = URL.createObjectURL(normalized);

      if (pendingBannerFile && bannerValue?.startsWith('blob:')) {
        URL.revokeObjectURL(bannerValue);
      }

      setPendingBannerFile(normalized);
      setValue('banner', previewUrl);
      setUploadError(null);
      setDialogOpen(false);
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      setSelectedFile(null);
    } catch (error) {
      setUploadError(getImageUploadErrorMessage(error));
    }
  };

  const removeImage = () => {
    if (pendingBannerFile && bannerValue?.startsWith('blob:')) {
      URL.revokeObjectURL(bannerValue);
    }
    setPendingBannerFile(null);
    setValue('banner', '');
  };

  const handleFormSubmit = async (data: CategoryFormData) => {
    if (isSubmitting || isUploading) return;

    try {
      setIsSubmitting(true);
      setUploadError(null);

      let bannerUrl = data.banner;

      // Upload image if it's a local preview or pending file
      if (pendingBannerFile) {
        try {
          setIsUploading(true);
          const uploadResult = await uploadImageMutation.mutateAsync({
            data: { file: pendingBannerFile },
          });
          bannerUrl = uploadResult.publicUrl || '';
          setValue('banner', bannerUrl);
          if (bannerValue?.startsWith('blob:')) {
            URL.revokeObjectURL(bannerValue);
          }
          setPendingBannerFile(null);
        } catch {
          const errorMessage = 'Error al subir la imagen';
          setUploadError(errorMessage);
          throw new Error(errorMessage);
        } finally {
          setIsUploading(false);
        }
      } else if (data.banner && (isBlobUrl(data.banner) || isDataUrl(data.banner))) {
        try {
          setIsUploading(true);
          const rawFile = await urlToFile(data.banner, 'category-banner.jpg');
          const normalized = await normalizeImageForUpload(rawFile, {
            fileName: 'category-banner.jpg',
          });
          const uploadResult = await uploadImageMutation.mutateAsync({
            data: { file: normalized },
          });
          bannerUrl = uploadResult.publicUrl || '';
          setValue('banner', bannerUrl);
        } catch {
          const errorMessage = 'Error al subir la imagen';
          setUploadError(errorMessage);
          throw new Error(errorMessage);
        } finally {
          setIsUploading(false);
        }
      }

      // Note: description is stored locally but not sent to API
      // as the current API doesn't support description field
      const categoryData = {
        name: data.name,
        banner: bannerUrl,
      };

      if (initialData?.id) {
        await updateCategoryMutation.mutateAsync({
          id: initialData.id,
          data: categoryData,
        });
      } else {
        await createCategoryMutation.mutateAsync({
          data: categoryData,
        });
      }
      await onSubmit();
    } catch {
      if (!uploadError) {
        // Only set a generic error if we don't already have an upload error
        setUploadError('Error al procesar el formulario');
      }
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <CardTitle>
          {initialData ? 'Editar Categoría' : 'Crear Nueva Categoría'}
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

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              {...register('name', { required: 'El nombre es requerido' })}
              placeholder="Ej. Fitness"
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
              placeholder="Describe la categoría..."
              rows={3}
              disabled={isSubmitting}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Banner Upload */}
          <div className="space-y-2">
            <Label htmlFor="banner">Banner de la Categoría</Label>
            {bannerValue ? (
              <div className="relative">
                <img
                  src={bannerValue}
                  alt="Preview"
                  className="w-full h-32 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-1 right-1"
                  onClick={removeImage}
                  disabled={isSubmitting}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground/50" />
                  <div className="mt-4">
                    <Label
                      htmlFor="banner-upload"
                      className="cursor-pointer text-primary hover:text-primary/80"
                    >
                      Haz clic para subir un banner
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      PNG, JPG, GIF, WEBP o AVIF
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Se recortará a formato cuadrado y se optimizará automáticamente
                    </p>
                  </div>
                </div>
              </div>
            )}
            <Input
              id="banner-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={isSubmitting}
            />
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
                `${initialData ? 'Actualizar' : 'Crear'} Categoría`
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
            aspect={cropConstraints.aspectRatio || 1}
          />
        )}
      </CardContent>
    </Card>
  );
}
