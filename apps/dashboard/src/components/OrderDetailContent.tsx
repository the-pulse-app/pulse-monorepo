import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CustomerOperationalDetails } from '@/components/CustomerOperationalInfo';
import type { CustomerOperationalUser } from '@/lib/customer-operational';

type OrderDetailUser = CustomerOperationalUser & {
  id?: string;
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
};

type OrderDetailActivity = {
  id?: string;
  title?: string | null;
  categoryName?: string | null;
  locationAddress?: string | null;
  locationName?: string | null;
};

type OrderDetailItem = {
  id: string;
  quantity?: number | null;
  unitPrice?: number | null;
  totalPrice?: number | null;
  scannedAt?: string | Date | null;
  scheduleSlot?: {
    startDate?: string | Date | null;
  } | null;
  sellable?: {
    name?: string | null;
    type?: string | null;
  } | null;
};

type OrderDetailPayment = {
  id: string;
  amount?: number | null;
  platform?: string | null;
  status?: string | null;
  date?: string | Date | null;
};

export type OrderDetailView = {
  id: string;
  status: string;
  paymentMethod: string;
  date: string | Date;
  subtotal?: number | null;
  service?: number | null;
  total: number;
  paymentAccountType?: string | null;
  hasBankTransferReceipt?: boolean | null;
  bankTransferReceiptUploadedAt?: string | Date | null;
  bankTransferApprovedAt?: string | Date | null;
  user?: OrderDetailUser | null;
  activity?: OrderDetailActivity | null;
  items?: OrderDetailItem[] | null;
  itemsCount?: number | null;
  payments?: OrderDetailPayment[] | null;
};

type MercadoPagoPaymentView = {
  id: string;
  status?: string | null;
  statusDetail?: string | null;
  transactionAmount?: number | null;
  paymentMethodId?: string | null;
  paymentTypeId?: string | null;
  dateApproved?: string | Date | null;
  dateLastUpdated?: string | Date | null;
  dateCreated?: string | Date | null;
};

export type MercadoPagoDiagnosticsView = {
  rawJson?: string | null;
  externalReference?: string | null;
  paymentAccountType?: string | null;
  hasPayments?: boolean | null;
  paymentsCount?: number | null;
  approvedPaymentsCount?: number | null;
  latestStatus?: string | null;
  latestStatusDetail?: string | null;
  payments: MercadoPagoPaymentView[];
};

function getInitials(name?: string | null) {
  if (!name) return 'U';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function getOrderStatusMeta(status: string) {
  switch (status) {
    case 'approved':
      return { label: 'Aprobado', className: 'bg-green-100 text-green-800' };
    case 'pending':
      return { label: 'Pendiente', className: 'bg-yellow-100 text-yellow-800' };
    case 'cancelled':
      return { label: 'Cancelado', className: 'bg-slate-200 text-slate-800' };
    case 'rejected':
      return { label: 'Rechazado', className: 'bg-red-100 text-red-800' };
    default:
      return { label: status, className: 'bg-slate-200 text-slate-800' };
  }
}

function StatusBadge({ status }: { status: string }) {
  const meta = getOrderStatusMeta(status);
  return <Badge className={meta.className}>{meta.label}</Badge>;
}

function formatMoney(value?: number | null) {
  return `$${Number(value ?? 0).toLocaleString('es-AR')}`;
}

function formatDateTime(value?: string | Date | null) {
  if (!value) return '—';
  return new Date(value).toLocaleString('es-AR');
}

type OrderDetailContentProps = {
  order: OrderDetailView;
  fallbackActivity?: OrderDetailActivity | null;
  isAdmin?: boolean;
  receiptUrl?: string | null;
  receiptLoading?: boolean;
  mercadoPagoPayments?: MercadoPagoDiagnosticsView | null;
  mercadoPagoPaymentsLoading?: boolean;
  mercadoPagoPaymentsError?: string | null;
  approveBankTransferLoading?: boolean;
  onApproveBankTransfer?: () => void;
  onFetchMercadoPagoPayments?: () => void;
  onCopyMercadoPagoPayments?: () => void;
};

export function OrderDetailContent({
  order,
  fallbackActivity,
  isAdmin = false,
  receiptUrl,
  receiptLoading = false,
  mercadoPagoPayments,
  mercadoPagoPaymentsLoading = false,
  mercadoPagoPaymentsError,
  approveBankTransferLoading = false,
  onApproveBankTransfer,
  onFetchMercadoPagoPayments,
  onCopyMercadoPagoPayments,
}: OrderDetailContentProps) {
  const activity = order.activity ?? fallbackActivity;

  return (
    <div className="space-y-6 mt-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resumen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Estado</span>
            <StatusBadge status={order.status} />
          </div>
          <div className="flex justify-between">
            <span>Fecha</span>
            <span>{formatDateTime(order.date)}</span>
          </div>
          <div className="flex justify-between">
            <span>Total</span>
            <span>{formatMoney(order.total)}</span>
          </div>
          <div className="flex justify-between">
            <span>Método</span>
            <span>{order.paymentMethod}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cliente</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={order.user?.avatar ?? ''} />
              <AvatarFallback>{getInitials(order.user?.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-medium">{order.user?.name || 'Sin nombre'}</p>
              <p className="break-words text-muted-foreground">
                {String(order.user?.email ?? 'Sin email')}
              </p>
            </div>
          </div>
          <CustomerOperationalDetails user={order.user} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Actividad</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>{activity?.title || 'Sin título'}</p>
          <p className="text-muted-foreground">
            {String(activity?.categoryName ?? 'Sin categoría')}
          </p>
          <p className="text-muted-foreground">
            {String(
              activity?.locationAddress ??
                activity?.locationName ??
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
            <span>{formatMoney(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Servicio</span>
            <span>{formatMoney(order.service)}</span>
          </div>
          <div className="flex justify-between">
            <span>Total</span>
            <span>{formatMoney(order.total)}</span>
          </div>
          <div className="flex justify-between">
            <span>Cuenta de cobro</span>
            <span>{order.paymentAccountType ?? '—'}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Items comprados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {order.items?.length ? (
            order.items.map((item) => (
              <div key={item.id} className="rounded-md border p-3 space-y-2">
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="font-medium">
                      {item.sellable?.name ?? 'Item sin nombre'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.sellable?.type ?? 'Sin tipo'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p>x{item.quantity ?? 0}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatMoney(item.totalPrice)}
                    </p>
                  </div>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <span>Precio unitario</span>
                  <span>{formatMoney(item.unitPrice)}</span>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <span>Escaneado</span>
                  <span>
                    {item.scannedAt ? formatDateTime(item.scannedAt) : 'No'}
                  </span>
                </div>
                {item.scheduleSlot?.startDate ? (
                  <div className="flex justify-between gap-4 text-muted-foreground">
                    <span>Horario</span>
                    <span className="text-right">
                      {formatDateTime(item.scheduleSlot.startDate)}
                    </span>
                  </div>
                ) : null}
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">
              Esta orden no tiene items para mostrar.
              {order.itemsCount != null
                ? ` Items totales: ${order.itemsCount}`
                : ''}
            </p>
          )}
        </CardContent>
      </Card>

      {isAdmin ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Intentos de cobro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {order.payments?.length ? (
              order.payments.map((payment) => (
                <div
                  key={payment.id}
                  className="rounded-md border p-3 space-y-2"
                >
                  <div className="flex justify-between gap-4">
                    <span>Estado</span>
                    <span className="text-right">{payment.status}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>Monto</span>
                    <span className="text-right">
                      {formatMoney(payment.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>Plataforma</span>
                    <span className="text-right">
                      {payment.platform ?? '—'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>Fecha</span>
                    <span className="text-right">
                      {formatDateTime(payment.date)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">
                No hay intentos de cobro guardados para esta orden.
              </p>
            )}
          </CardContent>
        </Card>
      ) : null}

      {isAdmin && order.paymentMethod === 'mercadopago' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Mercado Pago</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Buscá en vivo los pagos de Mercado Pago de esta orden por
              `external_reference` para ver si hubo intentos y en qué estado
              quedaron.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={onFetchMercadoPagoPayments}
                disabled={
                  mercadoPagoPaymentsLoading || !onFetchMercadoPagoPayments
                }
              >
                {mercadoPagoPaymentsLoading
                  ? 'Consultando...'
                  : mercadoPagoPayments
                    ? 'Volver a buscar'
                    : 'Buscar pagos'}
              </Button>
              <Button
                variant="secondary"
                onClick={onCopyMercadoPagoPayments}
                disabled={
                  !mercadoPagoPayments?.rawJson || !onCopyMercadoPagoPayments
                }
              >
                Copiar JSON
              </Button>
            </div>

            {mercadoPagoPayments ? (
              <div className="space-y-2 rounded-md border p-3">
                <div className="flex justify-between gap-4">
                  <span>Referencia</span>
                  <span className="text-right break-all">
                    {mercadoPagoPayments.externalReference}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Cuenta</span>
                  <span className="text-right">
                    {mercadoPagoPayments.paymentAccountType}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>¿Hubo pagos?</span>
                  <span className="text-right">
                    {mercadoPagoPayments.hasPayments ? 'Sí' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Intentos</span>
                  <span className="text-right">
                    {mercadoPagoPayments.paymentsCount}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Aprobados</span>
                  <span className="text-right">
                    {mercadoPagoPayments.approvedPaymentsCount}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Último estado</span>
                  <span className="text-right">
                    {mercadoPagoPayments.latestStatus ?? '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Detalle</span>
                  <span className="text-right">
                    {mercadoPagoPayments.latestStatusDetail ?? '—'}
                  </span>
                </div>
                {mercadoPagoPayments.payments.length ? (
                  <div className="space-y-2 pt-2">
                    {mercadoPagoPayments.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="rounded-md border p-3 space-y-2"
                      >
                        <div className="flex justify-between gap-4">
                          <span>ID</span>
                          <span className="text-right break-all">
                            {payment.id}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Estado</span>
                          <span className="text-right">
                            {payment.status ?? '—'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Detalle</span>
                          <span className="text-right">
                            {payment.statusDetail ?? '—'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Monto</span>
                          <span className="text-right">
                            {payment.transactionAmount != null
                              ? formatMoney(payment.transactionAmount)
                              : '—'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Medio</span>
                          <span className="text-right">
                            {payment.paymentMethodId ??
                              payment.paymentTypeId ??
                              '—'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Aprobado</span>
                          <span className="text-right">
                            {formatDateTime(payment.dateApproved)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Actualizado</span>
                          <span className="text-right">
                            {formatDateTime(
                              payment.dateLastUpdated ?? payment.dateCreated,
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : mercadoPagoPaymentsError ? (
              <p className="text-sm text-red-600">{mercadoPagoPaymentsError}</p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Todavía no buscaste pagos en Mercado Pago.
              </p>
            )}
          </CardContent>
        </Card>
      ) : null}

      {order.paymentMethod === 'bank_transfer' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transferencia</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Comprobante</span>
              <span>
                {order.hasBankTransferReceipt ? 'Cargado' : 'Pendiente'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Subido</span>
              <span>{formatDateTime(order.bankTransferReceiptUploadedAt)}</span>
            </div>
            <div className="flex justify-between">
              <span>Aprobado</span>
              <span>{formatDateTime(order.bankTransferApprovedAt)}</span>
            </div>
            {order.hasBankTransferReceipt ? (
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
            <Button
              onClick={onApproveBankTransfer}
              disabled={
                approveBankTransferLoading ||
                order.status !== 'pending' ||
                !order.hasBankTransferReceipt ||
                !onApproveBankTransfer
              }
            >
              {order.status === 'approved'
                ? 'Transferencia aprobada'
                : approveBankTransferLoading
                  ? 'Aprobando...'
                  : 'Aprobar transferencia'}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
