import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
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

  const createCategoryMutation = useCategoryAdminControllerCreateCategory();
  const updateCategoryMutation = useCategoryAdminControllerUpdateCategory();
  const uploadImageMutation = useUploadsControllerUploadImage();

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
    };
  }, [selectedFile]);

  const {
    register,
    handleSubmit,
    control,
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

  const blobUrlToFile = async (
    blobUrl: string,
    fileName: string = 'icon.jpg',
  ): Promise<File> => {
    const response = await fetch(blobUrl);
    const blob = await response.blob();
    return new File([blob], fileName, { type: blob.type });
  };

  const dataUrlToFile = (
    dataUrl: string,
    fileName: string = 'icon.jpg',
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
    if (file) {
      // Check file size (2MB = 2 * 1024 * 1024 bytes)
      if (file.size > 2 * 1024 * 1024) {
        alert('El archivo es demasiado grande. El tamaño máximo es 2MB.');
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
    setValue('banner', croppedImageUrl);
    setDialogOpen(false);
    if (selectedFile) {
      URL.revokeObjectURL(selectedFile.preview);
    }
    setSelectedFile(null);
  };

  const removeImage = () => {
    setValue('banner', '');
  };

  const handleFormSubmit = async (data: CategoryFormData) => {
    if (isSubmitting || isUploading) return;

    try {
      setIsSubmitting(true);
      setUploadError(null);

      let bannerUrl = data.banner;

      // Upload image if it's a blob URL or data URL (cropped image)
      if (data.banner && (isBlobUrl(data.banner) || isDataUrl(data.banner))) {
        try {
          setIsUploading(true);
          let file: File;

          if (isBlobUrl(data.banner)) {
            file = await blobUrlToFile(data.banner, 'category-banner.jpg');
          } else {
            file = dataUrlToFile(data.banner, 'category-banner.jpg');
          }

          const uploadResult = await uploadImageMutation.mutateAsync({
            data: { file },
          });
          bannerUrl = uploadResult.publicUrl || '';

          // Update the form field with the uploaded URL to avoid re-uploading
          setValue('banner', bannerUrl);
        } catch (uploadErr) {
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
    } catch (error) {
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
                      PNG, JPG, GIF hasta 2MB
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Se recortará a formato cuadrado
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
