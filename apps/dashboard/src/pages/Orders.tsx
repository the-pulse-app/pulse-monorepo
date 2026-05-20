import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import {
  type OrderAdminControllerFindAllOrdersParams,
  type OrderAdminControllerFindAllOrdersStatusItem,
  useActivityAdminControllerFindActivitiesByOrganizer,
  useOrderAdminControllerFindAllOrders,
  useOrderAdminControllerFindOrder,
  useOrderAdminControllerApproveBankTransfer,
  useProfileAdminControllerGetMyProfile,
  orderAdminControllerGetBankTransferReceiptUrlForOrganizer,
  orderAdminControllerGetMercadoPagoPayments,
  getOrderAdminControllerFindAllOrdersQueryKey,
  getOrderAdminControllerFindOrderQueryKey,
} from '@pulse/api-client/react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, ChevronDown, Search } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { copyToClipboard } from '@/utils/clipboard';
import type { CustomerOperationalUser } from '@/lib/customer-operational';
import {
  OrderDetailContent,
  type OrderDetailView,
} from '@/components/OrderDetailContent';

const ORDER_STATUSES = [
  'approved',
  'pending',
  'cancelled',
  'rejected',
] as const;

type OrderRowView = {
  id: string;
  externalReference?: string;
  status: string;
  paymentMethod: string;
  date: string;
  subtotal?: number;
  service?: number;
  total: number;
  itemsCount: number;
  paymentAccountType?: string;
  user?: CustomerOperationalUser & {
    name?: string | null;
    email?: string | null;
    avatar?: string | null;
  };
  activity?: {
    title?: string | null;
    categoryName?: string | null;
    locationAddress?: string | null;
    locationName?: string | null;
  };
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

function getOrderStatusMeta(status: string) {
  switch (status) {
    case 'approved':
      return {
        label: 'Aprobado',
        className: 'bg-green-100 text-green-800',
      };
    case 'pending':
      return {
        label: 'Pendiente',
        className: 'bg-yellow-100 text-yellow-800',
      };
    case 'cancelled':
      return {
        label: 'Cancelado',
        className: 'bg-slate-200 text-slate-800',
      };
    case 'rejected':
      return {
        label: 'Rechazado',
        className: 'bg-red-100 text-red-800',
      };
    default:
      return {
        label: status,
        className: 'bg-slate-200 text-slate-800',
      };
  }
}

export function Orders() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const search = useSearch({ from: '/orders/' });
  const isMobile = useIsMobile();

  const setRouteSearch = useCallback(
    (patch: Record<string, unknown>) => {
      navigate({
        to: '/orders',
        search: (prev: Record<string, unknown>) => {
          const next = { ...prev, ...patch };
          Object.keys(next).forEach((key) => {
            if (
              next[key] === undefined ||
              next[key] === '' ||
              (Array.isArray(next[key]) && next[key].length === 0)
            ) {
              delete next[key];
            }
          });
          return next;
        },
        replace: true,
      });
    },
    [navigate],
  );

  const [searchInput, setSearchInput] = useState(search.search ?? '');

  useEffect(() => {
    setSearchInput(search.search ?? '');
  }, [search.search]);

  const selectedStatuses = useMemo(() => {
    if (Array.isArray(search.status)) return search.status;
    if (typeof search.status === 'string' && search.status.length > 0) {
      return search.status.split(',').filter(Boolean);
    }
    return [] as string[];
  }, [search.status]);

  const page = search.page ?? 1;
  const limit = search.limit ?? 20;

  useEffect(() => {
    const timer = setTimeout(() => {
      if ((search.search ?? '') === searchInput) return;
      setRouteSearch({ search: searchInput || undefined, page: 1 });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search.search, setRouteSearch]);

  const listParams: OrderAdminControllerFindAllOrdersParams = {
    page,
    limit,
    status: selectedStatuses.length
      ? (selectedStatuses as OrderAdminControllerFindAllOrdersStatusItem[])
      : undefined,
    search: search.search || undefined,
    activityId: search.activityId || undefined,
    startDate: search.startDate || undefined,
    endDate: search.endDate || undefined,
    sortBy: 'createdAt',
    sortDir: 'desc',
  };

  const { data: ordersData, isPending: ordersLoading } =
    useOrderAdminControllerFindAllOrders(listParams);
  const { data: activitiesData } =
    useActivityAdminControllerFindActivitiesByOrganizer();
  const { data: profileData } = useProfileAdminControllerGetMyProfile();
  const isAdmin = profileData?.type === 'admin';

  const selectedOrderId = search.orderId;

  const rows = (ordersData?.data ?? []) as OrderRowView[];
  const { data: selectedOrder, isPending: selectedOrderLoading } =
    useOrderAdminControllerFindOrder(selectedOrderId || '', {
      query: {
        queryKey: getOrderAdminControllerFindOrderQueryKey(
          selectedOrderId || '',
        ),
        enabled: Boolean(selectedOrderId),
      },
    });
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [mercadoPagoPayments, setMercadoPagoPayments] =
    useState<MercadoPagoPaymentsView | null>(null);
  const [mercadoPagoPaymentsLoading, setMercadoPagoPaymentsLoading] =
    useState(false);
  const [mercadoPagoPaymentsError, setMercadoPagoPaymentsError] = useState<
    string | null
  >(null);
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
  const meta = ordersData?.meta;

  const getStatusBadge = (status: string) => {
    const meta = getOrderStatusMeta(status);
    return <Badge className={meta.className}>{meta.label}</Badge>;
  };

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  };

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
      selectedOrder?.paymentMethod === 'bank_transfer' &&
      selectedOrder?.hasBankTransferReceipt
    ) {
      void fetchReceiptUrl();
      return;
    }
    setReceiptUrl(null);
  }, [
    fetchReceiptUrl,
    selectedOrder?.hasBankTransferReceipt,
    selectedOrder?.paymentMethod,
  ]);

  return (
    <div className="space-y-6 p-4">
      <PageHeader
        title="Órdenes"
        description="Revisa pagos, estados y detalle operativo de todas tus órdenes."
      />

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Buscar cliente, email, orden o actividad"
                className="pl-9"
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="justify-between">
                  {selectedStatuses.length > 0
                    ? `${selectedStatuses.length} estados`
                    : 'Todos los estados'}
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-[220px]">
                <DropdownMenuLabel>Estados</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {ORDER_STATUSES.map((status) => (
                  <DropdownMenuCheckboxItem
                    key={status}
                    checked={selectedStatuses.includes(status)}
                    onCheckedChange={(checked) => {
                      const next = checked
                        ? [...selectedStatuses, status]
                        : selectedStatuses.filter((s) => s !== status);
                      setRouteSearch({ status: next, page: 1 });
                    }}
                  >
                    {status}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Select
              value={search.activityId || 'all'}
              onValueChange={(value) =>
                setRouteSearch({
                  activityId: value === 'all' ? undefined : value,
                  page: 1,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Todas las actividades" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las actividades</SelectItem>
                {(activitiesData?.activities ?? []).map((activity) => (
                  <SelectItem key={activity.id} value={activity.id}>
                    {activity.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={String(limit)}
              onValueChange={(value) =>
                setRouteSearch({ limit: Number(value), page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Tamaño de página" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="20">20 / página</SelectItem>
                <SelectItem value="50">50 / página</SelectItem>
                <SelectItem value="100">100 / página</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <Input
              type="date"
              value={search.startDate ?? ''}
              onChange={(event) =>
                setRouteSearch({
                  startDate: event.target.value || undefined,
                  page: 1,
                })
              }
            />
            <Input
              type="date"
              value={search.endDate ?? ''}
              onChange={(event) =>
                setRouteSearch({
                  endDate: event.target.value || undefined,
                  page: 1,
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {ordersLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Calendar className="h-8 w-8 mx-auto mb-3" />
              No se encontraron órdenes con los filtros seleccionados.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Actividad</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Items</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((order) => (
                      <TableRow
                        key={order.id}
                        className="cursor-pointer"
                        onClick={() => setRouteSearch({ orderId: order.id })}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={order.user?.avatar ?? ''} />
                              <AvatarFallback>
                                {getInitials(order.user?.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">
                                {order.user?.name || 'Cliente sin nombre'}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {order.user?.email || 'Sin email'}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{order.activity?.title || '—'}</TableCell>
                        <TableCell>
                          {new Date(order.date).toLocaleDateString('es-AR')}
                        </TableCell>
                        <TableCell>
                          ${Number(order.total).toLocaleString('es-AR')}
                        </TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell>{order.itemsCount ?? 0}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Página {meta?.page ?? 1} de {meta?.totalPages ?? 1}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={(meta?.page ?? 1) <= 1}
                    onClick={() =>
                      setRouteSearch({
                        page: Math.max((meta?.page ?? 1) - 1, 1),
                      })
                    }
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    disabled={(meta?.page ?? 1) >= (meta?.totalPages ?? 1)}
                    onClick={() =>
                      setRouteSearch({
                        page: Math.min(
                          (meta?.page ?? 1) + 1,
                          meta?.totalPages ?? 1,
                        ),
                      })
                    }
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet
        open={Boolean(selectedOrderId)}
        onOpenChange={(open) => {
          if (!open) setRouteSearch({ orderId: undefined });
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
          ) : selectedOrder ? (
            <OrderDetailContent
              order={selectedOrder as OrderDetailView}
              isAdmin={isAdmin}
              receiptUrl={receiptUrl}
              receiptLoading={receiptLoading}
              mercadoPagoPayments={mercadoPagoPayments}
              mercadoPagoPaymentsLoading={mercadoPagoPaymentsLoading}
              mercadoPagoPaymentsError={mercadoPagoPaymentsError}
              approveBankTransferLoading={approveBankTransferMutation.isPending}
              onApproveBankTransfer={() =>
                approveBankTransferMutation.mutate({ id: selectedOrder.id })
              }
              onFetchMercadoPagoPayments={() => void fetchMercadoPagoPayments()}
              onCopyMercadoPagoPayments={() => void copyMercadoPagoPayments()}
            />
          ) : (
            <div className="mt-8 text-sm text-muted-foreground">
              No se pudo cargar el detalle de la orden.
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
