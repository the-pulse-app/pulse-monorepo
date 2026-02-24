import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useSellableAdminControllerCreateSellable,
  useSellableAdminControllerUpdateSellable,
  useSellableAdminControllerFindSellableById,
} from '@pulse/api-client/react';
// Note: Types are inferred from the API hooks
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { DollarSign, Ticket, Save, X } from 'lucide-react';
import { toast } from 'sonner';

// Schema for sellable form validation
const sellableFormSchema = z
  .object({
    name: z
      .string()
      .min(1, 'El nombre es requerido')
      .max(100, 'El nombre no puede exceder 100 caracteres'),
    description: z
      .string()
      .max(500, 'La descripción no puede exceder 500 caracteres')
      .optional()
      .or(z.literal('')),
    price: z
      .number()
      .min(0, 'El precio no puede ser negativo')
      .max(1000000, 'El precio no puede exceder $1,000,000'),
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
  });

type SellableFormData = z.infer<typeof sellableFormSchema>;

interface SellableFormProps {
  activityId: string;
  sellableId?: string; // For editing existing sellables
  onSuccess?: () => void;
  onCancel: () => void;
}

export function SellableForm({
  activityId,
  sellableId,
  onSuccess,
  onCancel,
}: SellableFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = Boolean(sellableId);

  // API hooks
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
          description: 'El item de acceso ha sido añadido a la actividad.',
        });
        onSuccess?.();
      },
      onError: (error) => {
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
      onError: (error) => {
        toast.error('Error al actualizar el item', {
          description:
            'Ha ocurrido un error al actualizar el item. Inténtalo de nuevo.',
        });
      },
    },
  });

  const form = useForm<SellableFormData>({
    resolver: zodResolver(sellableFormSchema),
    defaultValues: {
      name: '',
      description: '',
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

  // Watch linkedToSchedules to disable stock field when true
  const linkedToSchedules = form.watch('linkedToSchedules');
  const isClaimableFree = form.watch('isClaimableFree');
  const hasOrderItems = Boolean(
    (sellableData as any)?.hasOrderItems ??
      (isEditing &&
        sellableData &&
        sellableData.availableAmount < sellableData.quantity),
  );

  // Update form when sellable data is loaded (for editing)
  useEffect(() => {
    if (sellableData && isEditing) {
      form.reset({
        name: sellableData.name,
        description: (sellableData.description as string) || '',
        price: sellableData.price,
        quantity: sellableData.quantity,
        minQuantity: (sellableData as any).minQuantity || 1,
        maxQuantity: (sellableData as any).maxQuantity || 2,
        step: (sellableData as any).step || 1,
        transferable: sellableData.transferable,
        visible: sellableData.visible,
        linkedToSchedules: (sellableData as any).linkedToSchedules || false,
        isClaimableFree: (sellableData as any).isClaimableFree || false,
      });
    }
  }, [sellableData, isEditing, form]);

  useEffect(() => {
    if (isClaimableFree) {
      form.setValue('price', 0);
      form.setValue('minQuantity', 1);
      form.setValue('maxQuantity', 1);
      form.setValue('step', 1);
    }
  }, [isClaimableFree, form]);

  const handleSubmit = async (data: SellableFormData) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      if (isEditing && sellableId) {
        if (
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

        const updateData = {
          name: data.name,
          description: data.description || undefined,
          price: data.isClaimableFree ? 0 : data.price,
          quantity: data.quantity,
          minQuantity: data.isClaimableFree ? 1 : data.minQuantity,
          maxQuantity: data.isClaimableFree ? 1 : data.maxQuantity,
          step: data.isClaimableFree ? 1 : data.step,
          transferable: data.transferable,
          visible: data.visible,
          type: 'access' as const, // Type is fixed to access for now
          linkedToSchedules: data.linkedToSchedules,
          isClaimableFree: data.isClaimableFree,
        };

        await updateSellableMutation.mutateAsync({
          id: sellableId,
          data: updateData,
        });
      } else {
        const createData = {
          activityId,
          type: 'access' as const, // Type is fixed to access for now
          name: data.name,
          description: data.description || undefined,
          price: data.isClaimableFree ? 0 : data.price,
          quantity: data.quantity,
          minQuantity: data.isClaimableFree ? 1 : data.minQuantity,
          maxQuantity: data.isClaimableFree ? 1 : data.maxQuantity,
          step: data.isClaimableFree ? 1 : data.step,
          transferable: data.transferable,
          visible: data.visible,
          linkedToSchedules: data.linkedToSchedules,
          isClaimableFree: data.isClaimableFree,
        };

        await createSellableMutation.mutateAsync({ data: createData });
      }
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormLoading =
    isLoadingSellable ||
    isSubmitting ||
    createSellableMutation.isPending ||
    updateSellableMutation.isPending;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Ticket className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">
              {isEditing ? 'Editar Item de Acceso' : 'Crear Item de Acceso'}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {isEditing
                ? 'Modifica los detalles del item de acceso'
                : 'Añade un nuevo item de acceso para esta actividad'}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-200"
          >
            <Ticket className="h-3 w-3 mr-1" />
            Tipo: Acceso
          </Badge>
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            Sin imagen requerida
          </Badge>
        </div>

        <Separator />

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Básica</h3>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Item</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="ej. Entrada General, Acceso VIP, etc."
                        disabled={isFormLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Nombre descriptivo del item de acceso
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
                        placeholder="Describe qué incluye este acceso, beneficios, restricciones, etc."
                        className="min-h-[100px]"
                        disabled={isFormLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Información adicional sobre el item de acceso
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* Pricing and Availability */}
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
                          ? 'Stock deshabilitado - se maneja por horario específico'
                          : 'Número total de items disponibles'}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Quantity Constraints */}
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
                        Cantidad mínima por compra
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
                        Cantidad máxima por compra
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
                        Incremento para selección
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Settings */}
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
                          Los usuarios podrán ver y comprar este item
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
                          usuarios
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
                  name="isClaimableFree"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Ticket gratis reclamable
                        </FormLabel>
                        <FormDescription>
                          Si está activo, se limita a un reclamo por usuario por
                          evento.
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
                          El stock se manejará por horario específico en lugar
                          de stock general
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
              </div>
            </div>

            {/* Form Actions */}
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
      </CardContent>
    </Card>
  );
}
