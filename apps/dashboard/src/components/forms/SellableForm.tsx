import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useSellableAdminControllerCreateSellable,
  useSellableAdminControllerUpdateSellable,
  useSellableAdminControllerFindSellableById,
  useUploadsControllerUploadImage,
} from '@pulse/api-client/react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ImageCropper, type FileWithPreview } from '@/components/ui/image-crop';
import {
  getImageUploadErrorMessage,
  normalizeImageForUpload,
} from '@/lib/image-upload';
import { DollarSign, Ticket, Save, X, ShoppingBag, Upload } from 'lucide-react';
import { toast } from 'sonner';

const SELLABLE_TYPES = ['access', 'merch'] as const;

const sellableFormSchema = z
  .object({
    type: z.enum(SELLABLE_TYPES),
    name: z
      .string()
      .min(1, 'El nombre es requerido')
      .max(100, 'El nombre no puede exceder 100 caracteres'),
    description: z
      .string()
      .max(500, 'La descripción no puede exceder 500 caracteres')
      .optional()
      .or(z.literal('')),
    image: z
      .string()
      .url('La imagen debe ser una URL válida')
      .optional()
      .or(z.literal('')),
    price: z.number().min(0, 'El precio no puede ser negativo'),
    quantity: z
      .number()
      .int('La cantidad debe ser un número entero')
      .min(1, 'La cantidad mínima es 1')
      .max(10000, 'La cantidad máxima es 10,000'),
    minQuantity: z
      .number()
      .int('La cantidad mínima debe ser un número entero')
      .min(1, 'La cantidad mínima debe ser al menos 1'),
    maxQuantity: z
      .number()
      .int('La cantidad máxima debe ser un número entero')
      .min(1, 'La cantidad máxima debe ser al menos 1'),
    step: z
      .number()
      .int('El paso debe ser un número entero')
      .min(1, 'El paso debe ser al menos 1'),
    transferable: z.boolean(),
    visible: z.boolean(),
    linkedToSchedules: z.boolean(),
    isClaimableFree: z.boolean(),
  })
  .refine((data) => data.maxQuantity >= data.minQuantity, {
    message: 'La cantidad máxima debe ser mayor o igual a la cantidad mínima',
    path: ['maxQuantity'],
  })
  .superRefine((data, ctx) => {
    if (data.type !== 'merch') {
      return;
    }

    if (data.linkedToSchedules) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Merch no puede vincularse a horarios',
        path: ['linkedToSchedules'],
      });
    }

    if (data.isClaimableFree) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Merch no puede ser un ticket gratis reclamable',
        path: ['isClaimableFree'],
      });
    }
  });

type SellableFormData = z.infer<typeof sellableFormSchema>;
export type EditableSellable = NonNullable<
  ReturnType<typeof useSellableAdminControllerFindSellableById>['data']
> & {
  minQuantity?: number;
  maxQuantity?: number;
  step?: number;
  linkedToSchedules?: boolean;
  isClaimableFree?: boolean;
  hasOrderItems?: boolean;
};

interface SellableFormProps {
  activityId: string;
  sellableId?: string;
  initialSellable?: EditableSellable;
  onSuccess?: () => void;
  onCancel: () => void;
  surface?: 'card' | 'plain';
}

export function SellableForm({
  activityId,
  sellableId,
  initialSellable,
  onSuccess,
  onCancel,
  surface = 'card',
}: SellableFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const isEditing = Boolean(sellableId);

  const { data: sellableData, isLoading: isLoadingSellable } =
    useSellableAdminControllerFindSellableById(sellableId || '', {
      query: {
        enabled: isEditing,
        queryKey: ['sellable', sellableId],
      },
    });

  const createSellableMutation = useSellableAdminControllerCreateSellable({
    mutation: {
      onSuccess: () => {
        toast.success('Item creado exitosamente', {
          description: 'El item ha sido añadido a la actividad.',
        });
        onSuccess?.();
      },
      onError: () => {
        toast.error('Error al crear el item', {
          description:
            'Ha ocurrido un error al crear el item. Inténtalo de nuevo.',
        });
      },
    },
  });

  const updateSellableMutation = useSellableAdminControllerUpdateSellable({
    mutation: {
      onSuccess: () => {
        toast.success('Item actualizado exitosamente', {
          description: 'Los cambios han sido guardados.',
        });
        onSuccess?.();
      },
      onError: () => {
        toast.error('Error al actualizar el item', {
          description:
            'Ha ocurrido un error al actualizar el item. Inténtalo de nuevo.',
        });
      },
    },
  });
  const uploadImageMutation = useUploadsControllerUploadImage();

  const form = useForm<SellableFormData>({
    resolver: zodResolver(sellableFormSchema),
    defaultValues: {
      type: 'access',
      name: '',
      description: '',
      image: '',
      price: 0,
      quantity: 1,
      minQuantity: 1,
      maxQuantity: 2,
      step: 1,
      transferable: false,
      visible: true,
      linkedToSchedules: false,
      isClaimableFree: false,
    },
  });

  const sellableType = form.watch('type');
  const linkedToSchedules = form.watch('linkedToSchedules');
  const isClaimableFree = form.watch('isClaimableFree');
  const isMerch = sellableType === 'merch';
  const editableSellable =
    (sellableData as EditableSellable | undefined) ?? initialSellable;
  const hasOrderItems = Boolean(
    editableSellable?.hasOrderItems ??
      (isEditing &&
        editableSellable &&
        editableSellable.availableAmount < editableSellable.quantity),
  );

  useEffect(() => {
    if (editableSellable && isEditing) {
      form.reset({
        type:
          (editableSellable.type as 'access' | 'merch' | undefined) ?? 'access',
        name: editableSellable.name,
        description: editableSellable.description || '',
        image: editableSellable.image || '',
        price: editableSellable.price,
        quantity: editableSellable.quantity,
        minQuantity: editableSellable.minQuantity || 1,
        maxQuantity: editableSellable.maxQuantity || 2,
        step: editableSellable.step || 1,
        transferable: editableSellable.transferable,
        visible: editableSellable.visible,
        linkedToSchedules: editableSellable.linkedToSchedules || false,
        isClaimableFree: editableSellable.isClaimableFree || false,
      });
    }
  }, [editableSellable, isEditing, form]);

  useEffect(() => {
    if (isClaimableFree) {
      form.setValue('price', 0);
      form.setValue('minQuantity', 1);
      form.setValue('maxQuantity', 1);
      form.setValue('step', 1);
    }
  }, [isClaimableFree, form]);

  useEffect(() => {
    if (isMerch) {
      form.setValue('linkedToSchedules', false);
      form.setValue('isClaimableFree', false);
    } else {
      form.setValue('image', '');
    }
  }, [isMerch, form]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setUploadError('Solo se permiten archivos de imagen.');
      return;
    }

    const preview = URL.createObjectURL(file);
    const fileWithPreview = Object.assign(file, {
      preview,
    }) as FileWithPreview;

    setSelectedFile(fileWithPreview);
    setDialogOpen(true);
    setUploadError(null);
  };

  const handleImageCrop = async (croppedImage: Blob | File) => {
    try {
      setIsUploadingImage(true);
      const normalized = await normalizeImageForUpload(croppedImage, {
        fileName: `sellable-image-${Date.now()}.jpg`,
      });
      const uploadResult = await uploadImageMutation.mutateAsync({
        data: { file: normalized },
      });
      const uploadedUrl = uploadResult.publicUrl || '';

      if (!uploadedUrl) {
        throw new Error('No se recibió URL de imagen');
      }

      form.setValue('image', uploadedUrl, { shouldDirty: true });
      setUploadError(null);
      setDialogOpen(false);
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      setSelectedFile(null);
    } catch (error) {
      setUploadError(getImageUploadErrorMessage(error));
    } finally {
      setIsUploadingImage(false);
    }
  };

  const removeImage = () => {
    form.setValue('image', '', { shouldDirty: true });
    setUploadError(null);
  };

  const handleSubmit = async (data: SellableFormData) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      if (
        isEditing &&
        sellableId &&
        hasOrderItems &&
        sellableData &&
        Number(data.price) !== Number(sellableData.price)
      ) {
        form.setError('price', {
          type: 'manual',
          message:
            'No se puede actualizar el precio cuando ya existe al menos un item vendido.',
        });
        toast.error('Precio bloqueado', {
          description:
            'No se puede actualizar el precio cuando ya existe al menos un item vendido.',
        });
        return;
      }

      const payload = {
        type: data.type,
        name: data.name,
        description: data.description || undefined,
        image: data.type === 'merch' ? data.image || undefined : undefined,
        price: data.isClaimableFree ? 0 : data.price,
        quantity: data.quantity,
        minQuantity: data.isClaimableFree ? 1 : data.minQuantity,
        maxQuantity: data.isClaimableFree ? 1 : data.maxQuantity,
        step: data.isClaimableFree ? 1 : data.step,
        transferable: data.transferable,
        visible: data.visible,
        linkedToSchedules:
          data.type === 'merch' ? false : data.linkedToSchedules,
        isClaimableFree: data.type === 'merch' ? false : data.isClaimableFree,
      };

      if (isEditing && sellableId) {
        await updateSellableMutation.mutateAsync({
          id: sellableId,
          data: payload,
        });
      } else {
        await createSellableMutation.mutateAsync({
          data: {
            activityId,
            ...payload,
          },
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormLoading =
    isLoadingSellable ||
    isSubmitting ||
    isUploadingImage ||
    createSellableMutation.isPending ||
    updateSellableMutation.isPending ||
    uploadImageMutation.isPending;
  const showCardSurface = surface === 'card';

  return (
    <div
      className={
        showCardSurface
          ? 'w-full max-w-2xl mx-auto rounded-xl border bg-card text-card-foreground shadow'
          : 'w-full'
      }
    >
      {showCardSurface && (
        <div className="flex flex-col space-y-1.5 p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              {isMerch ? (
                <ShoppingBag className="h-5 w-5 text-primary" />
              ) : (
                <Ticket className="h-5 w-5 text-primary" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                {isEditing ? 'Editar Item' : 'Crear Item'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isEditing
                  ? 'Modifica los detalles del item de la actividad'
                  : 'Añade un nuevo item para esta actividad'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className={showCardSurface ? 'space-y-6 p-6 pt-0' : 'space-y-6'}>
        {uploadError && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <p className="text-sm text-destructive">{uploadError}</p>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-200"
          >
            {isMerch ? (
              <ShoppingBag className="h-3 w-3 mr-1" />
            ) : (
              <Ticket className="h-3 w-3 mr-1" />
            )}
            Tipo: {isMerch ? 'Merch' : 'Acceso'}
          </Badge>
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            Imagen opcional
          </Badge>
        </div>

        <Separator />

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Básica</h3>

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isFormLoading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="access">Acceso</SelectItem>
                        <SelectItem value="merch">Merch</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Acceso entra al flujo principal. Merch se muestra como
                      upsell en checkout.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Item</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={
                          isMerch
                            ? 'ej. Remera oficial, gorra, botella, etc.'
                            : 'ej. Entrada General, Acceso VIP, etc.'
                        }
                        disabled={isFormLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Nombre descriptivo del item.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={
                          isMerch
                            ? 'Describe el producto, talle, material o detalles importantes.'
                            : 'Describe qué incluye este acceso, beneficios, restricciones, etc.'
                        }
                        className="min-h-[100px]"
                        disabled={isFormLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Información adicional sobre el item.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isMerch && (
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Imagen del merch (Opcional)</FormLabel>
                      <FormControl>
                        <div className="space-y-3">
                          {field.value ? (
                            <div className="relative">
                              <img
                                src={field.value}
                                alt="Preview merch"
                                className="w-full h-48 object-cover rounded-lg"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="absolute top-2 right-2"
                                onClick={removeImage}
                                disabled={isFormLoading}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                              <div className="text-center">
                                <Upload className="mx-auto h-12 w-12 text-muted-foreground/50" />
                                <div className="mt-4">
                                  <label
                                    htmlFor="sellable-image-upload"
                                    className="cursor-pointer text-primary hover:text-primary/80"
                                  >
                                    Haz clic para subir una imagen
                                  </label>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    PNG, JPG, GIF, WEBP o AVIF
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Se recortará antes de subirla
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                          <Input
                            id="sellable-image-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            disabled={isFormLoading}
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Usa una sola imagen principal para el merch.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Precio y Disponibilidad</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Precio</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            className="pl-10"
                            disabled={
                              isFormLoading || hasOrderItems || isClaimableFree
                            }
                            {...field}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                          />
                        </div>
                      </FormControl>
                      {hasOrderItems && (
                        <FormDescription>
                          El precio no se puede modificar cuando ya existe al
                          menos un item vendido.
                        </FormDescription>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cantidad Disponible</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          placeholder="1"
                          disabled={isFormLoading || linkedToSchedules}
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        {linkedToSchedules
                          ? 'Stock deshabilitado, se maneja por horario específico.'
                          : 'Número total de items disponibles.'}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="minQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cantidad Mínima</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          placeholder="1"
                          disabled={isFormLoading || isClaimableFree}
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Cantidad mínima por compra.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maxQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cantidad Máxima</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          placeholder="2"
                          disabled={isFormLoading || isClaimableFree}
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Cantidad máxima por compra.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="step"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Incremento</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          placeholder="1"
                          disabled={isFormLoading || isClaimableFree}
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Incremento para selección.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Configuración</h3>

              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="visible"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Visible al Público
                        </FormLabel>
                        <FormDescription>
                          Los usuarios podrán ver y comprar este item.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isFormLoading}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="transferable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Transferible
                        </FormLabel>
                        <FormDescription>
                          Los compradores podrán transferir este item a otros
                          usuarios.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isFormLoading}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {!isMerch && (
                  <>
                    <FormField
                      control={form.control}
                      name="isClaimableFree"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              Ticket gratis reclamable
                            </FormLabel>
                            <FormDescription>
                              Si está activo, se limita a un reclamo por usuario
                              por evento.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              disabled={isFormLoading}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="linkedToSchedules"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              Vincular a varios horarios
                            </FormLabel>
                            <FormDescription>
                              El stock se manejará por horario específico en
                              lugar de stock general.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              disabled={isFormLoading}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </div>
            </div>

            <Separator />

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                type="submit"
                disabled={isFormLoading}
                className="flex-1 sm:flex-initial"
              >
                {isFormLoading ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {isEditing ? 'Actualizando...' : 'Creando...'}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {isEditing ? 'Actualizar Item' : 'Crear Item'}
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isFormLoading}
                className="flex-1 sm:flex-initial"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </form>
        </Form>
        {selectedFile && (
          <ImageCropper
            selectedFile={selectedFile}
            dialogOpen={dialogOpen}
            setDialogOpen={setDialogOpen}
            setSelectedFile={setSelectedFile}
            onCrop={handleImageCrop}
            aspect={1}
          />
        )}
      </div>
    </div>
  );
}
