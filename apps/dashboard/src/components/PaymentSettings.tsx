import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { LinkIcon, UnlinkIcon, InfoIcon, LandmarkIcon } from 'lucide-react';
import {
  useMPOAuthControllerGenerateMPLink,
  useMPOAuthControllerGetPaymentSettings,
  useMPOAuthControllerRevokeMPAccount,
  useOrganizationControllerFindMyOrganization,
  useOrganizationControllerUpdate,
} from '@pulse/api-client/react';
import ReactMarkdown from 'react-markdown';

interface PaymentSettingsData {
  userId: string;
  mpIntegrationStatus: string;
  hasLinkedAccount: boolean;
  accountInfo: {
    externalUserId: string;
    tokenExpiration: string;
    isActive: boolean;
  } | null;
}

export function PaymentSettings() {
  const [hasPressedLinkButton, setHasPressedLinkButton] = useState(false);
  const [bankTransferEnabled, setBankTransferEnabled] = useState(false);
  const [
    bankTransferInstructionsMarkdown,
    setBankTransferInstructionsMarkdown,
  ] =
    useState('');
  const [bankTransferStatus, setBankTransferStatus] = useState<string | null>(
    null,
  );

  const {
    data: paymentSettings,
    isLoading,
    refetch,
  } = useMPOAuthControllerGetPaymentSettings<PaymentSettingsData>();
  const organizationQuery = useOrganizationControllerFindMyOrganization();
  const linkAccountMutation = useMPOAuthControllerGenerateMPLink();
  const updateOrganizationMutation = useOrganizationControllerUpdate();

  const revokeAccountMutation = useMPOAuthControllerRevokeMPAccount({
    mutation: {
      onSuccess: () => {
        refetch();
      },
    },
  });

  useEffect(() => {
    if (!organizationQuery.data) {
      return;
    }

    setBankTransferEnabled(organizationQuery.data.bankTransferEnabled ?? false);
    setBankTransferInstructionsMarkdown(
      organizationQuery.data.bankTransferInstructionsMarkdown ?? '',
    );
  }, [organizationQuery.data]);

  const handleLinkMercadoPago = async () => {
    setHasPressedLinkButton(true);
    let popupWindow: Window | null = null;

    if (typeof window !== 'undefined') {
      popupWindow = window.open('about:blank', '_blank');
    }

    try {
      const data = await linkAccountMutation.mutateAsync();
      const url = (data as { url?: string })?.url;

      if (!url) {
        throw new Error('No se pudo generar el enlace de MercadoPago');
      }

      if (popupWindow && !popupWindow.closed) {
        popupWindow.location.href = url;
      } else if (typeof window !== 'undefined') {
        window.location.assign(url);
      }

      setTimeout(() => {
        void refetch();
      }, 2500);
      setTimeout(() => {
        void refetch();
      }, 5000);
    } catch {
      if (popupWindow && !popupWindow.closed) {
        popupWindow.close();
      }
    }
  };

  const saveBankTransferSettings = async () => {
    if (!organizationQuery.data?.id) {
      setBankTransferStatus('Primero crea tu organización.');
      return;
    }

    await updateOrganizationMutation.mutateAsync({
      id: organizationQuery.data.id,
      data: {
        bankTransferEnabled,
        bankTransferInstructionsMarkdown,
      },
    });

    await organizationQuery.refetch();
    setBankTransferStatus('Configuración de transferencia guardada.');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'linked':
        return (
          <Badge
            variant="default"
            className="bg-green-100 text-green-800 hover:bg-green-100"
          >
            Vinculado
          </Badge>
        );
      case 'pending':
        return <Badge variant="secondary">Pendiente</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      case 'revoked':
        return <Badge variant="outline">Revocado</Badge>;
      default:
        return <Badge variant="secondary">Desconocido</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <InfoIcon className="w-5 h-5" />
            Configuración de Pagos con MercadoPago
          </CardTitle>
          <CardDescription>
            Vincula tu cuenta de MercadoPago para recibir pagos directamente.
            Pulse retendrá la comisión configurada para ese método.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div>Cargando configuración de pagos...</div>
          ) : paymentSettings ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Estado de Integración:
                </span>
                {getStatusBadge(paymentSettings.mpIntegrationStatus)}
              </div>

              {paymentSettings.hasLinkedAccount &&
                paymentSettings.accountInfo && (
                  <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                    <h4 className="font-medium text-green-900">
                      Cuenta Vinculada
                    </h4>
                    <p className="text-sm text-green-700">
                      ID de Usuario MP:{' '}
                      {paymentSettings.accountInfo.externalUserId}
                    </p>
                    <p className="text-sm text-green-700">
                      Token expira:{' '}
                      {new Date(
                        paymentSettings.accountInfo.tokenExpiration,
                      ).toLocaleDateString()}
                    </p>
                    {!paymentSettings.accountInfo.isActive && (
                      <p className="text-sm font-medium text-red-700">
                        La cuenta no está activa
                      </p>
                    )}
                  </div>
                )}

              <div className="flex gap-3">
                {!paymentSettings.hasLinkedAccount ? (
                  <div className="space-y-2">
                    <Button
                      onClick={handleLinkMercadoPago}
                      disabled={linkAccountMutation.isPending}
                      className="flex items-center gap-2"
                    >
                      <LinkIcon className="w-4 h-4" />
                      {linkAccountMutation.isPending
                        ? 'Vinculando...'
                        : 'Vincular cuenta de MercadoPago'}
                    </Button>
                    {hasPressedLinkButton && (
                      <p className="text-xs text-muted-foreground">
                        Si la pestaña no abre automáticamente,{' '}
                        <button
                          type="button"
                          onClick={handleLinkMercadoPago}
                          disabled={linkAccountMutation.isPending}
                          className="text-primary underline disabled:opacity-60"
                        >
                          toca este link
                        </button>
                        .
                      </p>
                    )}
                  </div>
                ) : (
                  <Button
                    variant="destructive"
                    onClick={() => revokeAccountMutation.mutate({})}
                    disabled={revokeAccountMutation.isPending}
                    className="flex items-center gap-2"
                  >
                    <UnlinkIcon className="w-4 h-4" />
                    {revokeAccountMutation.isPending
                      ? 'Desvinculando...'
                      : 'Desvincular cuenta'}
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div>Error cargando configuración de pagos.</div>
          )}

          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertDescription>
              MercadoPago y transferencia bancaria convivirán como métodos de
              pago separados. El comprador elegirá el método en checkout.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LandmarkIcon className="w-5 h-5" />
            Transferencia bancaria
          </CardTitle>
          <CardDescription>
            Activa este método para que el comprador vea la opción de pagar por
            transferencia. Este método usa una comisión fija del 3%.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-1">
              <Label htmlFor="bank-transfer-enabled">
                Habilitar transferencia bancaria
              </Label>
              <p className="text-sm text-muted-foreground">
                Si está activa, checkout mostrará este método para tus eventos.
              </p>
            </div>
            <Switch
              id="bank-transfer-enabled"
              checked={bankTransferEnabled}
              onCheckedChange={setBankTransferEnabled}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bank-transfer-instructions">
              Instrucciones en markdown
            </Label>
            <Textarea
              id="bank-transfer-instructions"
              value={bankTransferInstructionsMarkdown}
              onChange={(event) =>
                setBankTransferInstructionsMarkdown(event.target.value)
              }
              placeholder={`**Alias:** pulse.organizer\n**CVU:** 0000003100000000000001\n\nEnviar comprobante luego del pago.`}
              rows={8}
            />
            <p className="text-xs text-muted-foreground">
              Usa markdown simple: `**negrita**`, listas con `-` o `1.`, y
              enlaces pegando la URL.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Vista previa</Label>
            <div className="rounded-lg border p-4">
              {bankTransferInstructionsMarkdown ? (
                <div className="prose prose-invert max-w-none text-sm">
                  <ReactMarkdown>{bankTransferInstructionsMarkdown}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Aún no cargaste instrucciones.
                </p>
              )}
            </div>
          </div>

          {bankTransferStatus ? (
            <Alert>
              <AlertDescription>{bankTransferStatus}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex gap-3">
            <Button
              onClick={() => void saveBankTransferSettings()}
              disabled={updateOrganizationMutation.isPending}
            >
              {updateOrganizationMutation.isPending
                ? 'Guardando...'
                : 'Guardar transferencia'}
            </Button>
            <Input value="3% comisión fija" disabled className="max-w-48" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
