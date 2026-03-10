import {
  getOrderAdminControllerFindAllOrdersQueryKey,
  getOrderAdminControllerFindOrderQueryKey,
  useOrderAdminControllerReimburseOrder,
} from '@pulse/api-client/react';
import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

type ReimbursableOrder = {
  id: string;
  status: string;
  paymentMethod: string;
  paymentAccountType?: string | null;
  subtotal: number;
  service: number;
  total: number;
};

interface ReimburseOrderDialogProps {
  order: ReimbursableOrder | null | undefined;
  orderQueryId?: string | null;
  onSuccess?: () => void;
  triggerLabel?: string;
  triggerClassName?: string;
  triggerVariant?:
    | 'default'
    | 'destructive'
    | 'outline'
    | 'secondary'
    | 'ghost'
    | 'link';
}

export function ReimburseOrderDialog({
  order,
  orderQueryId,
  onSuccess,
  triggerLabel = 'Reembolsar orden',
  triggerClassName,
  triggerVariant = 'outline',
}: ReimburseOrderDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [keepServiceCharge, setKeepServiceCharge] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reimburseMutation = useOrderAdminControllerReimburseOrder({
    mutation: {
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: getOrderAdminControllerFindAllOrdersQueryKey(),
          }),
          orderQueryId
            ? queryClient.invalidateQueries({
                queryKey:
                  getOrderAdminControllerFindOrderQueryKey(orderQueryId),
              })
            : Promise.resolve(),
        ]);

        toast.success('Orden reembolsada');
        setOpen(false);
        setKeepServiceCharge(false);
        setErrorMessage(null);
        onSuccess?.();
      },
      onError: (error: unknown) => {
        const message = normalizeMutationMessage(error);
        setErrorMessage(message);
      },
    },
  });

  const isEligible =
    order?.paymentMethod === 'mercadopago' && order.status === 'approved';

  const refundAmount = useMemo(() => {
    if (!order) return 0;
    return keepServiceCharge ? Number(order.subtotal) : Number(order.total);
  }, [keepServiceCharge, order]);

  if (!order || !isEligible) {
    return null;
  }

  const balanceWarning =
    order.paymentAccountType === 'linked'
      ? 'Los fondos deben estar en la cuenta conectada de Mercado Pago del organizador, disponibles o pendientes de liberación.'
      : 'Los fondos deben estar en la cuenta de Mercado Pago de la plataforma, disponibles o pendientes de liberación.';

  return (
    <>
      <Button
        variant={triggerVariant}
        className={triggerClassName}
        onClick={() => setOpen(true)}
      >
        {triggerLabel}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setErrorMessage(null);
            setKeepServiceCharge(false);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reembolsar orden</DialogTitle>
            <DialogDescription>
              El reembolso solo va a procesarse si el monto ya se encuentra en
              Mercado Pago, disponible o pendiente de liberación.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-sm">
            <div className="rounded-lg border bg-amber-50 p-3 text-amber-900">
              {balanceWarning}
            </div>

            <div className="flex items-start gap-3 rounded-lg border p-3">
              <Checkbox
                id={`keep-service-charge-${order.id}`}
                checked={keepServiceCharge}
                onCheckedChange={(checked) =>
                  setKeepServiceCharge(Boolean(checked))
                }
              />
              <div className="space-y-1">
                <Label htmlFor={`keep-service-charge-${order.id}`}>
                  Reembolsar sin devolver el cargo por servicio
                </Label>
                <p className="text-muted-foreground">
                  Se devuelve ${Number(order.subtotal).toLocaleString('es-AR')}{' '}
                  y Pulse retiene $
                  {Number(order.service).toLocaleString('es-AR')}.
                </p>
              </div>
            </div>

            <div className="rounded-lg border p-3">
              <div className="flex justify-between">
                <span>Monto a reembolsar</span>
                <span className="font-medium">
                  ${refundAmount.toLocaleString('es-AR')}
                </span>
              </div>
            </div>

            {errorMessage ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
                {errorMessage}
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={reimburseMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setErrorMessage(null);
                reimburseMutation.mutate({
                  id: order.id,
                  data: { keepServiceCharge },
                });
              }}
              disabled={reimburseMutation.isPending}
            >
              {reimburseMutation.isPending
                ? 'Reembolsando...'
                : 'Confirmar reembolso'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function normalizeMutationMessage(error: unknown): string {
  const raw = getErrorMessage(error) ?? 'No se pudo procesar el reembolso.';

  const message = Array.isArray(raw) ? raw.join(', ') : String(raw);
  const normalized = message.toLowerCase();

  if (
    normalized.includes('required funds are not available') ||
    normalized.includes('fondos') ||
    normalized.includes('saldo') ||
    normalized.includes('insufficient')
  ) {
    return 'No se pudo procesar el reembolso porque el saldo debe existir, disponible o pendiente de liberación, en la misma cuenta de Mercado Pago que recibió el pago.';
  }

  return message;
}

function getErrorMessage(error: unknown): string | string[] | null {
  if (!error || typeof error !== 'object') {
    return null;
  }

  const candidate = error as {
    message?: unknown;
    response?: {
      data?: {
        message?: unknown;
      };
    };
  };

  const responseMessage = candidate.response?.data?.message;
  if (typeof responseMessage === 'string' || Array.isArray(responseMessage)) {
    return responseMessage;
  }

  if (typeof candidate.message === 'string') {
    return candidate.message;
  }

  return null;
}
