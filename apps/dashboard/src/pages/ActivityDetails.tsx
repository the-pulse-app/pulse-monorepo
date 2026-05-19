import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Share2,
  Edit,
  Calendar,
  MapPin,
  DollarSign,
  CheckCircle,
  Circle,
  Clock,
  Trash2,
  Users,
  TrendingUp,
  QrCode,
  MessageCircle,
  ImagePlus,
  Loader2,
  X,
} from 'lucide-react';
import {
  useActivityAdminControllerGetActivityDetails,
  useActivityAdminControllerGetActivityParticipants,
  useActivityAdminControllerDeleteActivity,
  useOrderAdminControllerFindAllOrders,
  useOrderAdminControllerFindOrder,
  useOrderAdminControllerApproveBankTransfer,
  useActivityAdminControllerUpdateActivity,
  useUploadsControllerUploadImage,
  getActivityAdminControllerGetActivityDetailsQueryKey,
  getOrderAdminControllerFindOrderQueryKey,
  getOrderAdminControllerFindAllOrdersQueryKey,
  orderAdminControllerGetBankTransferReceiptUrlForOrganizer,
  orderAdminControllerGetMercadoPagoPayments,
  useProfileAdminControllerGetMyProfile,
} from '@pulse/api-client/react';
import { SellableForm } from '@/components/forms/SellableForm';
import type { EditableSellable } from '@/components/forms/SellableForm';
import { SellableCard } from '@/components/SellableCard';
import { ScheduleBuilder } from '@/components/ScheduleBuilder';
import { ScheduleDisplay } from '@/components/ScheduleDisplay';
import { ScheduleButton } from '@/components/ScheduleButton';
import { ReviewsBox } from '@/components/ui/ReviewsBox';
import {
  useScheduleIntegration,
  type ScheduleSlotSummary,
} from '@/hooks/useScheduleIntegration';
import { useIsMobile } from '@/hooks/use-mobile';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { copyToClipboard } from '@/utils/clipboard';
import { buildActivityPath, buildReviewPath } from '@/utils/activityLinks';
import { GoogleMapPreview } from '@/components/ui/google-map';
import { ImageCropper, type FileWithPreview } from '@/components/ui/image-crop';
import {
  getImageUploadErrorMessage,
  normalizeImageForUpload,
} from '@/lib/image-upload';
import { CustomerOperationalDetails } from '@/components/CustomerOperationalInfo';
import type { CustomerOperationalUser } from '@/lib/customer-operational';
import {
  OrderDetailContent,
  type MercadoPagoDiagnosticsView,
  type OrderDetailView,
} from '@/components/OrderDetailContent';

type ActivityOrderRow = {
  id: string;
  status: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  externalReference: string;
  subtotal: number;
  service: number;
  total: number;
  itemsCount: number;
  paymentAccountType?: string;
  user?: CustomerOperationalUser & {
    id?: string;
    name?: string | null;
    email?: string | null;
    avatar?: string | null;
  };
  activity?: {
    id?: string;
    title?: string | null;
    categoryName?: string | null;
    locationAddress?: string | null;
    locationName?: string | null;
  };
};

type ActivityParticipantRow = CustomerOperationalUser & {
  id: string;
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
  orderCount: number;
  totalSpent: number;
  lastOrderDate?: string | Date | null;
};

type MutationErrorLike = {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
};

type MercadoPagoPaymentsView = Awaited<
  ReturnType<typeof orderAdminControllerGetMercadoPagoPayments>
>;

function getErrorMessage(error: unknown, fallback: string) {
  const mutationError = error as MutationErrorLike;
  const message = mutationError?.response?.data?.message;

  if (Array.isArray(message)) {
    return message.join(', ');
  }

  if (typeof message === 'string' && message.length > 0) {
    return message;
  }

  return fallback;
}

function getActivityStatusLabel(status?: string | null) {
  const normalizedStatus = status?.toLowerCase();

  if (normalizedStatus === 'active') return 'Activa';
  if (normalizedStatus === 'draft') return 'Borrador';
  if (normalizedStatus === 'paused') return 'Pausada';
  if (normalizedStatus === 'cancelled') return 'Cancelada';

  return status || 'Sin estado';
}

function getActivityStatusBadgeClassName(status?: string | null) {
  const normalizedStatus = status?.toLowerCase();

  if (normalizedStatus === 'active') {
    return 'bg-primary/12 text-primary border-primary/20';
  }

  if (normalizedStatus === 'draft') {
    return 'bg-slate-200 text-slate-800 border-slate-300 dark:bg-white/8 dark:text-slate-200 dark:border-white/10';
  }

  if (normalizedStatus === 'paused') {
    return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/12 dark:text-amber-300 dark:border-amber-500/20';
  }

  if (normalizedStatus === 'cancelled') {
    return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/12 dark:text-red-300 dark:border-red-500/20';
  }

  return 'bg-slate-200 text-slate-800 border-slate-300 dark:bg-white/8 dark:text-slate-200 dark:border-white/10';
}

function getActivityTextItems(value: unknown): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export function ActivityDetails() {
  const params = useParams({ from: '/activities/$activityId' });
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  const [isCreateSellableOpen, setIsCreateSellableOpen] = useState(false);
  const [isEditSellableOpen, setIsEditSellableOpen] = useState(false);
  const [editingSellableId, setEditingSellableId] = useState<string | null>(
    null,
  );
  const [selectedOrder, setSelectedOrder] = useState<ActivityOrderRow | null>(
    null,
  );
  const [selectedParticipant, setSelectedParticipant] =
    useState<ActivityParticipantRow | null>(null);
  const selectedOrderId = selectedOrder?.id ?? null;
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [mercadoPagoPayments, setMercadoPagoPayments] =
    useState<MercadoPagoPaymentsView | null>(null);
  const [mercadoPagoPaymentsLoading, setMercadoPagoPaymentsLoading] =
    useState(false);
  const [mercadoPagoPaymentsError, setMercadoPagoPaymentsError] = useState<
    string | null
  >(null);
  const [ordersPage, setOrdersPage] = useState(1);
  const [isImageUpdating, setIsImageUpdating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
    };
  }, [selectedFile]);

  // Get the activity data from API with aggregations
  const {
    data: activityData,
    isPending,
    error,
  } = useActivityAdminControllerGetActivityDetails(params.activityId);

  // Get activity orders from global paginated endpoint
  const { data: ordersData, isPending: ordersLoading } =
    useOrderAdminControllerFindAllOrders({
      activityId: params.activityId,
      page: ordersPage,
      limit: 20,
      sortBy: 'createdAt',
      sortDir: 'desc',
    });

  const { data: participantsData, isPending: participantsLoading } =
    useActivityAdminControllerGetActivityParticipants(params.activityId);
  const { data: selectedOrderDetail, isPending: selectedOrderLoading } =
    useOrderAdminControllerFindOrder(selectedOrderId || '', {
      query: {
        queryKey: getOrderAdminControllerFindOrderQueryKey(
          selectedOrderId || '',
        ),
        enabled: Boolean(selectedOrderId),
      },
    });
  const { data: profileData } = useProfileAdminControllerGetMyProfile();
  const isAdmin = profileData?.type === 'admin';

  const deleteActivityMutation = useActivityAdminControllerDeleteActivity({
    mutation: {
      onSuccess: () => {
        toast.success('Actividad eliminada', {
          description: 'La actividad ha sido eliminada exitosamente.',
        });
        navigate({ to: '/activities' });
      },
      onError: (error: any) => {
        const message =
          error?.response?.data?.message ||
          'No se pudo eliminar la actividad. Inténtalo de nuevo.';
        toast.error('Error al eliminar la actividad', {
          description: Array.isArray(message) ? message.join(', ') : message,
        });
      },
    },
  });

  const updateActivityMutation = useActivityAdminControllerUpdateActivity();
  const uploadImageMutation = useUploadsControllerUploadImage();
  const approveBankTransferMutation =
    useOrderAdminControllerApproveBankTransfer({
      mutation: {
        onSuccess: async () => {
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: getOrderAdminControllerFindAllOrdersQueryKey(),
            }),
            queryClient.invalidateQueries({
              queryKey: getOrderAdminControllerFindOrderQueryKey(
                selectedOrderId || '',
              ),
            }),
          ]);
        },
      },
    });

  // Mock form interface for schedule integration (ActivityDetails doesn't have a form)
  const mockSetValue = () => {}; // No-op since we don't have a form to update
  const mockWatch = (field: string) => {
    if (field === 'startDate')
      return activityData?.startDate
        ? new Date(activityData.startDate)
        : new Date();
    if (field === 'endDate')
      return activityData?.endDate
        ? new Date(activityData.endDate)
        : new Date();
    return undefined;
  };

  // Schedule integration
  const {
    scheduleData,
    scheduleSlots,
    showScheduleBuilder,
    setShowScheduleBuilder,
    handleScheduleSave,
    handleScheduleRemove,
    getScheduleBuilderInitialData,
    isScheduleActive,
    isCreatingSchedule,
    isUpdatingSchedule,
    isDeletingSchedule,
    isRegeneratingSlots,
    handleSlotToggle,
    handleSlotDelete,
    slotActionState,
  } = useScheduleIntegration({
    activityId: params.activityId,
    setValue: mockSetValue as any,
    watch: mockWatch as any,
    persistOnSave: true,
  });

  const fetchReceiptUrl = useCallback(async () => {
    if (!selectedOrderId) return;
    setReceiptLoading(true);
    try {
      const response =
        await orderAdminControllerGetBankTransferReceiptUrlForOrganizer(
          selectedOrderId,
        );
      setReceiptUrl(response.signedUrl ?? null);
    } finally {
      setReceiptLoading(false);
    }
  }, [selectedOrderId]);

  useEffect(() => {
    setMercadoPagoPayments(null);
    setMercadoPagoPaymentsError(null);
    setMercadoPagoPaymentsLoading(false);
  }, [selectedOrderId]);

  const fetchMercadoPagoPayments = useCallback(async () => {
    if (!selectedOrderId) return;

    setMercadoPagoPaymentsLoading(true);
    setMercadoPagoPaymentsError(null);

    try {
      const response =
        await orderAdminControllerGetMercadoPagoPayments(selectedOrderId);

      setMercadoPagoPayments(response);
    } catch (error) {
      const message = getErrorMessage(
        error,
        'No pudimos buscar los pagos de Mercado Pago.',
      );
      setMercadoPagoPayments(null);
      setMercadoPagoPaymentsError(message);
      toast.error('No se pudo consultar Mercado Pago', {
        description: message,
      });
    } finally {
      setMercadoPagoPaymentsLoading(false);
    }
  }, [selectedOrderId]);

  const copyMercadoPagoPayments = useCallback(async () => {
    if (!mercadoPagoPayments?.rawJson) return;

    try {
      await copyToClipboard(mercadoPagoPayments.rawJson);
      toast.success('JSON copiado', {
        description: 'La respuesta de Mercado Pago quedó en tu portapapeles.',
      });
    } catch {
      toast.error('No se pudo copiar el JSON');
    }
  }, [mercadoPagoPayments?.rawJson]);

  useEffect(() => {
    if (
      selectedOrderDetail?.paymentMethod === 'bank_transfer' &&
      selectedOrderDetail?.hasBankTransferReceipt
    ) {
      void fetchReceiptUrl();
      return;
    }
    setReceiptUrl(null);
  }, [
    fetchReceiptUrl,
    selectedOrderDetail?.hasBankTransferReceipt,
    selectedOrderDetail?.paymentMethod,
  ]);

  // Show loading state
  if (isPending) {
    return <ActivityDetailsSkeleton />;
  }

  // Show error state
  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Error al cargar la actividad</p>
        <Button
          onClick={() => navigate({ to: '/activities' })}
          className="mt-4"
        >
          Volver a actividades
        </Button>
      </div>
    );
  }

  // Show not found state (only after loading is complete)
  if (!isPending && !activityData) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">Actividad no encontrada</p>
        <Button
          onClick={() => navigate({ to: '/activities' })}
          className="mt-4"
        >
          Volver a actividades
        </Button>
      </div>
    );
  }

  const normalizedImages = Array.isArray(activityData.images)
    ? activityData.images.filter(
        (image): image is string =>
          typeof image === 'string' && image.length > 0,
      )
    : [];
  const galleryImages =
    normalizedImages.length > 0
      ? normalizedImages
      : typeof activityData.banner === 'string' &&
          activityData.banner.length > 0
        ? [activityData.banner]
        : [];
  const primaryImage =
    galleryImages[0] ||
    (typeof activityData.banner === 'string' && activityData.banner.length > 0
      ? activityData.banner
      : null);

  const syncActivityImages = async (images: string[]) => {
    const nextBanner = images[0] ?? '';

    await updateActivityMutation.mutateAsync({
      id: params.activityId,
      data: {
        images,
        banner: nextBanner,
      },
    });

    await queryClient.invalidateQueries({
      queryKey: getActivityAdminControllerGetActivityDetailsQueryKey(
        params.activityId,
      ),
    });
  };

  const handleUploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';

    if (!file) {
      return;
    }

    if (galleryImages.length >= 8) {
      toast.error('Límite alcanzado', {
        description: 'Solo puedes tener hasta 8 imágenes.',
      });
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Archivo invalido', {
        description: 'Solo se permiten archivos de imagen.',
      });
      return;
    }

    const preview = URL.createObjectURL(file);
    const fileWithPreview = Object.assign(file, {
      preview,
    }) as FileWithPreview;

    setSelectedFile(fileWithPreview);
    setDialogOpen(true);
  };

  const handleImageCrop = async (croppedImage: Blob | File) => {
    try {
      setIsImageUpdating(true);
      setDialogOpen(false);
      const file = await normalizeImageForUpload(croppedImage, {
        fileName: `activity-image-${Date.now()}.jpg`,
      });
      const uploadResult = await uploadImageMutation.mutateAsync({
        data: { file },
      });
      const uploadedUrl = uploadResult.publicUrl || '';
      if (!uploadedUrl) {
        throw new Error('No se recibió URL de imagen');
      }

      await syncActivityImages([...galleryImages, uploadedUrl]);
      toast.success('Imagen agregada');
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      setSelectedFile(null);
    } catch (error) {
      toast.error('No se pudo subir la imagen', {
        description: getImageUploadErrorMessage(error),
      });
    } finally {
      setIsImageUpdating(false);
    }
  };

  const handleDeleteImage = async (indexToDelete: number) => {
    try {
      setIsImageUpdating(true);
      const nextImages = galleryImages.filter(
        (_, index) => index !== indexToDelete,
      );
      await syncActivityImages(nextImages);
      toast.success('Imagen eliminada');
    } catch {
      toast.error('No se pudo eliminar la imagen');
    } finally {
      setIsImageUpdating(false);
    }
  };

  // Format dates for display
  const formattedDate = new Date(activityData.startDate).toLocaleDateString(
    'es-ES',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    },
  );

  const formattedTime = new Date(activityData.startDate).toLocaleTimeString(
    'es-ES',
    {
      hour: '2-digit',
      minute: '2-digit',
    },
  );

  const handleBack = () => {
    navigate({ to: '/activities' });
  };

  const handleShare = () => {
    const baseUrl = import.meta.env.VITE_APP_URL || 'http://localhost:8081';
    const activityPath = buildActivityPath({
      title: activityData.title,
      fallbackRef: activityData.id,
    });

    if (!activityPath) {
      toast.error('No se pudo copiar el link');
      return;
    }

    copyToClipboard(`${baseUrl}${activityPath}`)
      .then(() =>
        toast.success('Link copiado', {
          description: 'Envíalo a quien quieras invitar',
        }),
      )
      .catch(() => toast.error('No se pudo copiar el link'));
  };

  const handleEdit = () => {
    navigate({ to: `/activities/${params.activityId}/edit` });
  };

  const handleDelete = async () => {
    if ((activityData.summary?.approvedOrdersCount || 0) > 0) {
      toast.error('No se puede eliminar la actividad', {
        description: 'La actividad tiene órdenes vendidas.',
      });
      return;
    }

    if (confirm('¿Estás seguro de que quieres eliminar esta actividad?')) {
      try {
        await deleteActivityMutation.mutateAsync({ id: params.activityId });
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  };

  const occupationPercentage = activityData.summary?.occupationPercentage || 0;
  const locationAddress =
    typeof activityData.location?.address === 'string'
      ? activityData.location.address
      : '';
  const locationLatitude =
    typeof activityData.location?.latitude === 'number'
      ? activityData.location.latitude
      : null;
  const locationLongitude =
    typeof activityData.location?.longitude === 'number'
      ? activityData.location.longitude
      : null;
  const mapCenter =
    locationLatitude !== null && locationLongitude !== null
      ? { lat: locationLatitude, lng: locationLongitude }
      : null;
  const mapQuery = mapCenter
    ? `${locationLatitude},${locationLongitude}`
    : locationAddress;
  const mapsLinkUrl = mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        mapQuery,
      )}`
    : null;
  const requiredItems = getActivityTextItems(activityData.requiredItems);
  const includedItems = getActivityTextItems(activityData.includedItems);
  const quickStats = [
    {
      label: 'Participantes',
      value:
        participantsData?.totalParticipants ??
        activityData.summary?.participantCount ??
        0,
      icon: Users,
    },
    {
      label: 'Ingresos totales',
      value: `$${(activityData.summary?.totalRevenue || 0).toLocaleString(
        'es-AR',
      )}`,
      icon: DollarSign,
    },
    {
      label: 'Ordenes',
      value: activityData.summary?.approvedOrdersCount || 0,
      icon: CheckCircle,
    },
    {
      label: 'Ocupación',
      value: `${occupationPercentage.toFixed(1)}%`,
      icon: TrendingUp,
    },
  ];

  const handleScanQR = () => {
    navigate({ to: `/${params.activityId}/scanner` });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-lg leading-tight">
                {activityData.title || 'Sin título'}
              </h1>
              <p className="text-sm text-muted-foreground">
                {activityData.category?.name || 'Sin categoría'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="hidden sm:flex"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Compartir
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="hidden sm:flex"
            >
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="sm:hidden h-8 w-8 p-0"
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEdit}
              className="sm:hidden h-8 w-8 p-0"
            >
              <Edit className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative">
        {/* Activity Banner - Full Width Hero */}
        {primaryImage ? (
          <div className="relative h-64 md:h-80 lg:h-90">
            <img
              src={primaryImage}
              alt={activityData.title || 'Activity image'}
              className="w-full h-full object-cover"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

            {/* Activity Title and Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <Badge
                      variant="secondary"
                      className="bg-white/20 text-white border-white/30 mb-3"
                    >
                      {activityData.category?.name || 'Sin categoría'}
                    </Badge>
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-2">
                      {activityData.title || 'Sin título'}
                    </h1>
                  </div>
                  <Badge
                    variant="secondary"
                    className={getActivityStatusBadgeClassName(
                      activityData.status,
                    )}
                  >
                    {getActivityStatusLabel(activityData.status)}
                  </Badge>
                </div>

                {/* Key Info Row */}
                <div className="flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formattedDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{formattedTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {String(activityData.location.address) ||
                        'No especificada'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-semibold">
                      {(activityData.summary?.totalRevenue || 0).toLocaleString(
                        'es-AR',
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Fallback for no image */
          <div className="relative h-64 md:h-80 bg-gradient-to-br from-primary/20 to-primary/5">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Calendar className="h-8 w-8" />
                </div>
                <p className="text-sm">Sin imagen disponible</p>
              </div>
            </div>

            {/* Activity Title and Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <Badge variant="secondary" className="mb-3">
                      {activityData.category?.name || 'Sin categoría'}
                    </Badge>
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-2">
                      {activityData.title || 'Sin título'}
                    </h1>
                  </div>
                  <Badge
                    variant="secondary"
                    className={getActivityStatusBadgeClassName(
                      activityData.status,
                    )}
                  >
                    {getActivityStatusLabel(activityData.status)}
                  </Badge>
                </div>

                {/* Key Info Row */}
                <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formattedDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{formattedTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {String(activityData.location) || 'No especificada'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-semibold">
                      {(activityData.summary?.totalRevenue || 0).toLocaleString(
                        'es-AR',
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Quick Statistics Cards */}
          <div className="flex gap-4 overflow-x-auto pb-1">
            {quickStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card
                  key={stat.label}
                  className="min-w-[180px] flex-1 bg-card text-foreground shadow-sm"
                >
                  <CardHeader>
                    <CardTitle className="text-md font-semibold text-muted-foreground">
                      {stat.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                      <p className="text-2xl font-semibold text-foreground">
                        {stat.value}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Descripción</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {String(
                  activityData.description ||
                    'Sin descripción disponible para esta actividad.',
                )}
              </p>
            </CardContent>
          </Card>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-4"
          >
            <div className="md:hidden">
              <Select value={activeTab} onValueChange={setActiveTab}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Seleccionar sección" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="orders">Órdenes</SelectItem>
                  <SelectItem value="participants">Participantes</SelectItem>
                  <SelectItem value="schedules">Horarios</SelectItem>
                  <SelectItem value="sellables">Items</SelectItem>
                  <SelectItem value="images">Imágenes</SelectItem>
                  <SelectItem value="reviews">Reseñas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <TabsList className="hidden w-full md:grid  md:grid-cols-6 sm:gap-2">
              <TabsTrigger value="orders">Órdenes</TabsTrigger>
              <TabsTrigger value="participants">Participantes</TabsTrigger>
              <TabsTrigger value="schedules">Horarios</TabsTrigger>
              <TabsTrigger value="sellables">Items</TabsTrigger>
              <TabsTrigger value="images">Imágenes</TabsTrigger>
              <TabsTrigger value="reviews">Reseñas</TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Órdenes ({ordersData?.meta?.total || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {ordersLoading ? (
                    <div className="space-y-3">
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-4"
                        >
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-[200px]" />
                            <Skeleton className="h-4 w-[150px]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : ordersData?.data && ordersData.data.length > 0 ? (
                    <div className="space-y-4">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Cliente</TableHead>
                              <TableHead>Fecha</TableHead>
                              <TableHead>Total</TableHead>
                              <TableHead>Estado</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {ordersData.data.map((order: any) => (
                              <TableRow
                                key={order.id}
                                className="cursor-pointer"
                                onClick={() => setSelectedOrder(order)}
                              >
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8">
                                      <AvatarImage
                                        src={order.user?.avatar || ''}
                                        alt={order.user?.name || 'Cliente'}
                                      />
                                      <AvatarFallback>
                                        {getInitials(order.user?.name)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <div className="font-medium">
                                        {order.user?.name ||
                                          'Cliente sin nombre'}
                                      </div>
                                      <div className="text-sm text-muted-foreground">
                                        {(order.itemsCount ?? 0).toString()}{' '}
                                        items
                                      </div>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="text-sm">
                                    {new Date(
                                      order.createdAt,
                                    ).toLocaleDateString('es-AR', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="font-medium">
                                    $
                                    {Number(order.total).toLocaleString(
                                      'es-AR',
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      order.status === 'approved'
                                        ? 'default'
                                        : 'secondary'
                                    }
                                    className={
                                      order.status === 'approved'
                                        ? 'bg-green-100 text-green-800'
                                        : ''
                                    }
                                  >
                                    {order.status === 'approved'
                                      ? 'Aprobado'
                                      : order.status}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                          Página {ordersData?.meta?.page ?? 1} de{' '}
                          {ordersData?.meta?.totalPages ?? 1}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            disabled={(ordersData?.meta?.page ?? 1) <= 1}
                            onClick={() =>
                              setOrdersPage((prev) => Math.max(1, prev - 1))
                            }
                            aria-label="Página anterior"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            disabled={
                              (ordersData?.meta?.page ?? 1) >=
                              (ordersData?.meta?.totalPages ?? 1)
                            }
                            onClick={() =>
                              setOrdersPage((prev) =>
                                Math.min(
                                  ordersData?.meta?.totalPages ?? prev + 1,
                                  prev + 1,
                                ),
                              )
                            }
                            aria-label="Página siguiente"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                        <Users className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Aún no hay órdenes para esta actividad
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="participants" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Participantes (
                    {participantsData?.totalParticipants ??
                      activityData.summary?.participantCount ??
                      0}
                    )
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {participantsLoading ? (
                    <div className="space-y-3">
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-4"
                        >
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-[220px]" />
                            <Skeleton className="h-4 w-[160px]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : participantsData?.participants?.length ? (
                    <div className="space-y-4">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Participante</TableHead>
                              <TableHead>Órdenes</TableHead>
                              <TableHead>Total</TableHead>
                              <TableHead>Última compra</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {participantsData.participants.map(
                              (participant) => {
                                const name = participant.name || 'Usuario';
                                const email = participant.email || 'Sin email';
                                const participantRow =
                                  participant as ActivityParticipantRow;
                                return (
                                  <TableRow
                                    key={participant.id}
                                    className="cursor-pointer"
                                    onClick={() =>
                                      setSelectedParticipant(participantRow)
                                    }
                                  >
                                    <TableCell>
                                      <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                          <AvatarImage
                                            src={participant.avatar || ''}
                                            alt={name}
                                          />
                                          <AvatarFallback>
                                            {getInitials(name)}
                                          </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                          <div className="font-medium">
                                            {name}
                                          </div>
                                          <div className="text-sm text-muted-foreground">
                                            {email}
                                          </div>
                                        </div>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="font-medium">
                                        {participant.orderCount}
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="font-medium">
                                        $
                                        {participant.totalSpent.toLocaleString(
                                          'es-AR',
                                        )}
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="text-sm text-muted-foreground">
                                        {participant.lastOrderDate
                                          ? new Date(
                                              participant.lastOrderDate,
                                            ).toLocaleDateString('es-AR', {
                                              day: 'numeric',
                                              month: 'short',
                                              year: 'numeric',
                                            })
                                          : '—'}
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                );
                              },
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                        <Users className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Aún no hay participantes registrados
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schedules" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Horarios</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {scheduleData ? (
                    <ScheduleDisplay
                      scheduleData={scheduleData}
                      onRemove={handleScheduleRemove}
                      isRemoving={isDeletingSchedule}
                    />
                  ) : (
                    <></>
                  )}

                  <ScheduleSlotsTable
                    slots={scheduleSlots}
                    onToggleActive={handleSlotToggle}
                    onDeleteSlot={handleSlotDelete}
                    actionState={slotActionState}
                    isLoading={isRegeneratingSlots}
                  />

                  <ScheduleButton
                    hasSchedule={isScheduleActive}
                    onClick={() => setShowScheduleBuilder(true)}
                    disabled={
                      isCreatingSchedule ||
                      isUpdatingSchedule ||
                      isRegeneratingSlots
                    }
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sellables" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Items disponibles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activityData.sellables?.map((sellable: any) => (
                      <SellableCard
                        key={sellable.id}
                        sellable={sellable}
                        onEdit={(sellableId) => {
                          if (isMobile) {
                            navigate({
                              to: '/activities/$activityId/sellables/create',
                              params: { activityId: params.activityId },
                              search: { sellableId },
                            });
                          } else {
                            // Open desktop edit dialog
                            setEditingSellableId(sellableId);
                            setIsEditSellableOpen(true);
                          }
                        }}
                      />
                    ))}

                    {/* Add Item Button */}
                    <div
                      className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 flex flex-col items-center justify-center min-h-[200px] hover:border-primary/50 transition-colors cursor-pointer group"
                      onClick={() => {
                        if (isMobile) {
                          // Redirect to mobile create page
                          navigate({
                            to: '/activities/$activityId/sellables/create',
                            params: { activityId: params.activityId },
                          });
                        } else {
                          // Open desktop dialog
                          setIsCreateSellableOpen(true);
                        }
                      }}
                    >
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors">
                        <DollarSign className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                        Agregar item
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="images" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Imágenes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                      Gestiona la galería de la actividad (máximo 8).
                    </p>
                    <label className="inline-flex">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUploadImage}
                        disabled={isImageUpdating || galleryImages.length >= 8}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isImageUpdating || galleryImages.length >= 8}
                        asChild
                      >
                        <span>
                          <ImagePlus className="h-4 w-4 mr-2" />
                          Subir imagen
                        </span>
                      </Button>
                    </label>
                  </div>

                  {galleryImages.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {galleryImages.map((image, index) => (
                        <div
                          key={`${image}-${index}`}
                          className="border rounded-lg overflow-hidden"
                        >
                          <img
                            src={image}
                            alt={`Imagen ${index + 1}`}
                            className="w-full h-40 object-cover"
                          />
                          <div className="p-3 flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              {index === 0
                                ? 'Principal (banner)'
                                : `Imagen ${index + 1}`}
                            </span>
                            <Button
                              type="button"
                              variant="destructive"
                              size="icon"
                              onClick={() => handleDeleteImage(index)}
                              disabled={isImageUpdating}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground">
                      Esta actividad no tiene imágenes cargadas.
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Reseñas</CardTitle>
                </CardHeader>
                <CardContent>
                  <ReviewsBox
                    activityId={activityData.id}
                    variant="horizontal"
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  const baseUrl =
                    import.meta.env.VITE_APP_URL || 'http://localhost:8081';
                  const reviewPath = buildReviewPath({
                    title: activityData.title,
                    fallbackRef: activityData.id,
                  });

                  if (!reviewPath) {
                    toast.error('No se pudo copiar el link');
                    return;
                  }

                  copyToClipboard(`${baseUrl}${reviewPath}`)
                    .then(() =>
                      toast.success('Link copiado', {
                        description: 'Envíalo a tus clientes',
                      }),
                    )
                    .catch(() => toast.error('No se pudo copiar el link'));
                }}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Pedir Opiniones
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleScanQR}
              >
                <QrCode className="h-4 w-4 mr-3" />
                Escanear QR
              </Button>

              <Button
                variant="destructive"
                className="w-full justify-start"
                onClick={handleDelete}
                disabled={deleteActivityMutation.isPending}
              >
                <Trash2 className="h-4 w-4 mr-3" />
                Eliminar actividad
              </Button>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ubicación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mapCenter ? (
                <GoogleMapPreview center={mapCenter} height={192} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Ubicación no especificada.
                </p>
              )}

              {locationAddress && (
                <p className="text-sm text-muted-foreground">
                  {locationAddress}
                </p>
              )}

              {mapsLinkUrl && (
                <Button
                  variant="link"
                  className="h-auto p-0 text-primary"
                  onClick={() => window.open(mapsLinkUrl, '_blank')}
                >
                  Ver en Google Maps
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Requisitos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {requiredItems.length > 0 ? (
                <ul className="space-y-2">
                  {requiredItems.map((requirement, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Circle className="h-3 w-3 mt-1 text-red-500 flex-shrink-0" />
                      <span className="min-w-0 break-words leading-5">
                        {requirement}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No hay requisitos cargados.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Included */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Incluye</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {includedItems.length > 0 ? (
                <ul className="space-y-2">
                  {includedItems.map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-3 w-3 mt-1 text-green-600 flex-shrink-0" />
                      <span className="min-w-0 break-words leading-5">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No hay ítems incluidos cargados.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Sellable Dialog */}
      <Dialog
        open={isCreateSellableOpen}
        onOpenChange={setIsCreateSellableOpen}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <SellableForm
            activityId={params.activityId}
            surface="plain"
            onSuccess={() => {
              setIsCreateSellableOpen(false);
              // Optionally refetch activity data to update the UI
              window.location.reload(); // Simple refresh for now
            }}
            onCancel={() => setIsCreateSellableOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Sellable Dialog */}
      <Dialog open={isEditSellableOpen} onOpenChange={setIsEditSellableOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Item de Acceso</DialogTitle>
          </DialogHeader>
          {editingSellableId && (
            <SellableForm
              activityId={params.activityId}
              sellableId={editingSellableId}
              surface="plain"
              initialSellable={
                activityData.sellables?.find(
                  (sellable: { id: string }) =>
                    sellable.id === editingSellableId,
                ) as EditableSellable | undefined
              }
              onSuccess={() => {
                setIsEditSellableOpen(false);
                setEditingSellableId(null);
                // Optionally refetch activity data to update the UI
                window.location.reload(); // Simple refresh for now
              }}
              onCancel={() => {
                setIsEditSellableOpen(false);
                setEditingSellableId(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Schedule Builder Modal */}
      {showScheduleBuilder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="max-h-[90vh] overflow-y-auto">
            <ScheduleBuilder
              initialData={getScheduleBuilderInitialData()}
              onSave={handleScheduleSave}
              onCancel={() => setShowScheduleBuilder(false)}
              isSubmitting={
                isCreatingSchedule || isUpdatingSchedule || isRegeneratingSlots
              }
            />
          </div>
        </div>
      )}

      {selectedFile && (
        <ImageCropper
          selectedFile={selectedFile}
          dialogOpen={dialogOpen}
          setDialogOpen={setDialogOpen}
          setSelectedFile={setSelectedFile}
          onCrop={handleImageCrop}
          aspect={2}
        />
      )}

      <Dialog
        open={Boolean(selectedParticipant)}
        onOpenChange={(open) => {
          if (!open) setSelectedParticipant(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalle del participante</DialogTitle>
          </DialogHeader>
          {selectedParticipant ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage
                    src={selectedParticipant.avatar || ''}
                    alt={selectedParticipant.name || 'Participante'}
                  />
                  <AvatarFallback>
                    {getInitials(selectedParticipant.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-medium">
                    {selectedParticipant.name || 'Sin nombre'}
                  </p>
                  <p className="break-words text-sm text-muted-foreground">
                    {selectedParticipant.email || 'Sin email'}
                  </p>
                </div>
              </div>

              <CustomerOperationalDetails user={selectedParticipant} />

              <div className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Órdenes
                  </p>
                  <p className="font-medium">
                    {selectedParticipant.orderCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Total
                  </p>
                  <p className="font-medium">
                    ${selectedParticipant.totalSpent.toLocaleString('es-AR')}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Última compra
                  </p>
                  <p className="font-medium">
                    {selectedParticipant.lastOrderDate
                      ? new Date(
                          selectedParticipant.lastOrderDate,
                        ).toLocaleDateString('es-AR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—'}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Sheet
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <SheetContent
          side={isMobile ? 'bottom' : 'right'}
          className={
            isMobile
              ? 'h-[100dvh] w-full max-w-none rounded-none overflow-y-auto'
              : 'w-[560px] max-w-[95vw] overflow-y-auto'
          }
        >
          {selectedOrderLoading ? (
            <div className="mt-8 text-sm text-muted-foreground">
              Cargando detalle de la orden...
            </div>
          ) : selectedOrderDetail || selectedOrder ? (
            <OrderDetailContent
              order={(selectedOrderDetail ?? selectedOrder) as OrderDetailView}
              fallbackActivity={{
                id: activityData.id,
                title: activityData.title,
                categoryName: activityData.category?.name ?? null,
                locationAddress: activityData.location?.address ?? null,
                locationName: activityData.locationName ?? null,
              }}
              isAdmin={isAdmin}
              receiptUrl={receiptUrl}
              receiptLoading={receiptLoading}
              mercadoPagoPayments={
                mercadoPagoPayments as MercadoPagoDiagnosticsView | null
              }
              mercadoPagoPaymentsLoading={mercadoPagoPaymentsLoading}
              mercadoPagoPaymentsError={mercadoPagoPaymentsError}
              approveBankTransferLoading={approveBankTransferMutation.isPending}
              onApproveBankTransfer={() => {
                if (!selectedOrderId) return;
                approveBankTransferMutation.mutate({ id: selectedOrderId });
              }}
              onFetchMercadoPagoPayments={() => void fetchMercadoPagoPayments()}
              onCopyMercadoPagoPayments={() => void copyMercadoPagoPayments()}
            />
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

interface ScheduleSlotsTableProps {
  slots: ScheduleSlotSummary[];
  onToggleActive: (slotId: string, isActive: boolean) => Promise<void> | void;
  onDeleteSlot: (slotId: string) => Promise<void> | void;
  actionState: { togglingId: string | null; deletingId: string | null };
  isLoading?: boolean;
}

function ScheduleSlotsTable({
  slots,
  onToggleActive,
  onDeleteSlot,
  actionState,
  isLoading = false,
}: ScheduleSlotsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(slots.length / pageSize));

  useEffect(() => {
    setCurrentPage((prevPage) => Math.min(prevPage, totalPages));
  }, [totalPages]);

  if (isLoading) {
    return (
      <div className="border rounded-lg bg-muted/40">
        <div className="px-4 py-2 border-b">
          <h4 className="text-sm font-medium">Slots generados</h4>
        </div>
        <div className="flex min-h-32 items-center justify-center gap-2 px-4 py-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Regenerando slots...
        </div>
      </div>
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="border rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">
        No hay horarios generados para esta actividad.
      </div>
    );
  }

  const clampedPage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedSlots = slots.slice(
    (clampedPage - 1) * pageSize,
    clampedPage * pageSize,
  );

  const formatRange = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return `${startDate.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })} · ${endDate.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  };

  return (
    <div className="border rounded-lg bg-muted/40">
      <div className="px-4 py-2 border-b">
        <h4 className="text-sm font-medium">Slots generados</h4>
      </div>
      <div className="divide-y">
        {paginatedSlots.map((slot) => {
          const soldPercentage = slot.maxOccupancy
            ? Math.min(
                100,
                Math.max(
                  0,
                  Math.round(
                    (1 - slot.availableOccupancy / slot.maxOccupancy) * 100,
                  ),
                ),
              )
            : 0;
          const isToggling = actionState.togglingId === slot.id;
          const isDeleting = actionState.deletingId === slot.id;

          return (
            <div
              key={slot.id}
              className="px-4 py-3 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {formatRange(slot.startDate, slot.endDate)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Cupos disponibles: {slot.availableOccupancy}/
                  {slot.maxOccupancy}
                </p>
              </div>

              <div className="flex items-center gap-4 md:min-w-[320px] justify-between md:justify-end">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase text-muted-foreground">
                    Activo
                  </span>
                  <Switch
                    checked={slot.isActive}
                    onCheckedChange={(checked) => {
                      void onToggleActive(slot.id, checked);
                    }}
                    disabled={isToggling || isDeleting}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase text-muted-foreground">
                    Vendido
                  </span>
                  <Badge variant="secondary" className="px-2 py-1 text-xs">
                    {soldPercentage}%
                  </Badge>
                </div>

                <Button
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => {
                    void onDeleteSlot(slot.id);
                  }}
                  disabled={isDeleting}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      {totalPages > 1 && (
        <div className="px-4 py-2 border-t flex items-center justify-end gap-2 text-xs text-muted-foreground">
          <Button
            variant="ghost"
            size="sm"
            disabled={clampedPage === 1}
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
          >
            Anterior
          </Button>
          <span>
            Página {clampedPage} de {totalPages}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={clampedPage === totalPages}
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
          >
            Siguiente
          </Button>
        </div>
      )}
    </div>
  );
}

function ActivityDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header Skeleton */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8" />
            <div>
              <Skeleton className="h-6 w-48 mb-1" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-20 hidden sm:block" />
            <Skeleton className="h-8 w-16 hidden sm:block" />
            <Skeleton className="h-8 w-8 sm:hidden" />
            <Skeleton className="h-8 w-8 sm:hidden" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </div>

      {/* Hero Section Skeleton */}
      <div className="relative h-64 md:h-80 lg:h-96">
        <Skeleton className="w-full h-full" />

        {/* Hero Content Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1">
                <Skeleton className="h-6 w-24 mb-3 rounded-full" />
                <Skeleton className="h-12 w-3/4 mb-2" />
              </div>
              <Skeleton className="h-7 w-20 rounded-full" />
            </div>

            {/* Key Info Row Skeleton */}
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-28" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-12" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Quick Statistics Skeleton */}
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex min-w-[180px] flex-1 items-start justify-between rounded-xl bg-muted/60 p-4"
              >
                <div className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-6 w-24" />
                </div>
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>
            ))}
          </div>

          {/* Description Skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </CardContent>
          </Card>

          {/* Tabs Skeleton */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-9 w-24 rounded-lg" />
              ))}
            </div>
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex items-center space-x-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[200px]" />
                        <Skeleton className="h-4 w-[150px]" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 space-y-6">
          {/* Quick Actions Skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-28" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>

          {/* Requirements Skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-20" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Skeleton className="h-3 w-3 mt-1 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="flex items-start gap-2">
                  <Skeleton className="h-3 w-3 mt-1 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex items-start gap-2">
                  <Skeleton className="h-3 w-3 mt-1 rounded-full" />
                  <Skeleton className="h-4 w-36" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Included Skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-16" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Skeleton className="h-3 w-3 mt-1 rounded-full" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <div className="flex items-start gap-2">
                  <Skeleton className="h-3 w-3 mt-1 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
