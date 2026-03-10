import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import {
  useActivityAdminControllerFindActivitiesByOrganizer,
  useOrderAdminControllerFindAllOrders,
  useOrderAdminControllerFindOrder,
  useOrderAdminControllerApproveBankTransfer,
  orderAdminControllerGetBankTransferReceiptUrlForOrganizer,
  getOrderAdminControllerFindAllOrdersQueryKey,
  getOrderAdminControllerFindOrderQueryKey,
} from '@pulse/api-client/react';
import { useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { ReimburseOrderDialog } from '@/components/orders/ReimburseOrderDialog';

const ORDER_STATUSES = [
  'approved',
  'pending',
  'reimbursed',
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
  reimbursedAt?: string | null;
  reimbursedAmount?: number | null;
  reimbursedServiceAmount?: number | null;
  user?: {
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

  const listParams = {
    page,
    limit,
    status: selectedStatuses.length ? selectedStatuses : undefined,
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

  const selectedOrderId = search.orderId;

  const rows = (ordersData?.data ?? []) as OrderRowView[];
  const { data: selectedOrder, isPending: selectedOrderLoading } =
    useOrderAdminControllerFindOrder(selectedOrderId || '', {
      query: { enabled: Boolean(selectedOrderId) },
    });
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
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
    if (status === 'approved') {
      return <Badge className="bg-green-100 text-green-800">Aprobado</Badge>;
    }
    if (status === 'pending') {
      return <Badge className="bg-yellow-100 text-yellow-800">Pendiente</Badge>;
    }
    if (status === 'cancelled') {
      return <Badge variant="secondary">Cancelado</Badge>;
    }
    if (status === 'reimbursed') {
      return <Badge className="bg-blue-100 text-blue-800">Reembolsado</Badge>;
    }
    return <Badge variant="destructive">Rechazado</Badge>;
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
            <div className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Resumen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Estado</span>
                    {getStatusBadge(selectedOrder.status)}
                  </div>
                  <div className="flex justify-between">
                    <span>Fecha</span>
                    <span>
                      {new Date(selectedOrder.date).toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total</span>
                    <span>
                      ${Number(selectedOrder.total).toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Método</span>
                    <span>{selectedOrder.paymentMethod}</span>
                  </div>
                  {selectedOrder.reimbursedAt ? (
                    <div className="flex justify-between">
                      <span>Reembolsado</span>
                      <span>
                        {new Date(selectedOrder.reimbursedAt).toLocaleString(
                          'es-AR',
                        )}
                      </span>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Cliente</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p>{selectedOrder.user?.name || 'Sin nombre'}</p>
                  <p className="text-muted-foreground">
                    {String(selectedOrder.user?.email ?? 'Sin email')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Actividad</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p>{selectedOrder.activity?.title || 'Sin título'}</p>
                  <p className="text-muted-foreground">
                    {String(
                      selectedOrder.activity?.categoryName ?? 'Sin categoría',
                    )}
                  </p>
                  <p className="text-muted-foreground">
                    {String(
                      selectedOrder.activity?.locationAddress ??
                        selectedOrder.activity?.locationName ??
                        'Sin ubicación',
                    )}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Finanzas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>
                      $
                      {Number(selectedOrder.subtotal ?? 0).toLocaleString(
                        'es-AR',
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Servicio</span>
                    <span>
                      $
                      {Number(selectedOrder.service ?? 0).toLocaleString(
                        'es-AR',
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total</span>
                    <span>
                      ${Number(selectedOrder.total).toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cuenta de cobro</span>
                    <span>{selectedOrder.paymentAccountType ?? '—'}</span>
                  </div>
                  {selectedOrder.reimbursedAmount ? (
                    <div className="flex justify-between">
                      <span>Monto reembolsado</span>
                      <span>
                        $
                        {Number(selectedOrder.reimbursedAmount).toLocaleString(
                          'es-AR',
                        )}
                      </span>
                    </div>
                  ) : null}
                  {selectedOrder.reimbursedServiceAmount ? (
                    <div className="flex justify-between">
                      <span>Servicio retenido</span>
                      <span>
                        $
                        {Number(
                          selectedOrder.reimbursedServiceAmount,
                        ).toLocaleString('es-AR')}
                      </span>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {selectedOrder.paymentMethod === 'mercadopago' ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Acciones</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <ReimburseOrderDialog
                      order={selectedOrder}
                      orderQueryId={selectedOrder.id}
                      triggerVariant="destructive"
                      triggerLabel="Reembolsar con Mercado Pago"
                    />
                  </CardContent>
                </Card>
              ) : null}

              {selectedOrder.paymentMethod === 'bank_transfer' ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Transferencia</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Comprobante</span>
                      <span>
                        {selectedOrder.hasBankTransferReceipt
                          ? 'Cargado'
                          : 'Pendiente'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Subido</span>
                      <span>
                        {selectedOrder.bankTransferReceiptUploadedAt
                          ? new Date(
                              selectedOrder.bankTransferReceiptUploadedAt,
                            ).toLocaleString('es-AR')
                          : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Aprobado</span>
                      <span>
                        {selectedOrder.bankTransferApprovedAt
                          ? new Date(
                              selectedOrder.bankTransferApprovedAt,
                            ).toLocaleString('es-AR')
                          : '—'}
                      </span>
                    </div>
                    {selectedOrder.hasBankTransferReceipt ? (
                      <div className="space-y-2">
                        <div className="text-xs text-muted-foreground">
                          {receiptLoading
                            ? 'Cargando comprobante...'
                            : receiptUrl
                              ? 'Comprobante cargado'
                              : 'No se pudo cargar el comprobante'}
                        </div>
                        {receiptUrl ? (
                          <img
                            src={receiptUrl}
                            alt="Comprobante de transferencia"
                            className="w-full max-w-md rounded-md border"
                          />
                        ) : null}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">
                        Sin comprobante
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button
                        onClick={() =>
                          approveBankTransferMutation.mutate({
                            id: selectedOrder.id,
                          })
                        }
                        disabled={
                          approveBankTransferMutation.isPending ||
                          selectedOrder.status !== 'pending' ||
                          !selectedOrder.hasBankTransferReceipt
                        }
                      >
                        {selectedOrder.status === 'approved'
                          ? 'Transferencia aprobada'
                          : approveBankTransferMutation.isPending
                            ? 'Aprobando...'
                            : 'Aprobar transferencia'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : null}
            </div>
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
