import { useState } from 'react';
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
import { LinkIcon, UnlinkIcon, InfoIcon } from 'lucide-react';
import {
  useMPOAuthControllerGenerateMPLink,
  useMPOAuthControllerGetPaymentSettings,
  useMPOAuthControllerRevokeMPAccount,
} from '@pulse/api-client/react';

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

  // Fetch payment settings for current user
  const {
    data: paymentSettings,
    isLoading,
    refetch,
  } = useMPOAuthControllerGetPaymentSettings<PaymentSettingsData>();

  const linkAccountMutation = useMPOAuthControllerGenerateMPLink();

  // Revoke MP account mutation
  const revokeAccountMutation = useMPOAuthControllerRevokeMPAccount({
    mutation: {
      onSuccess: () => {
        refetch();
      },
    },
  });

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
        // Safari can block popups even on click. Same-tab redirect avoids blocking.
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
            Pulse retendrá una comisión del 5% por cada transacción.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Payment Settings Display */}
          {isLoading ? (
            <div>Cargando configuración de pagos...</div>
          ) : paymentSettings ? (
            <div className="space-y-4">
              {/* Status Display */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Estado de Integración:
                </span>
                {getStatusBadge(paymentSettings.mpIntegrationStatus)}
              </div>

              {/* Account Info */}
              {paymentSettings.hasLinkedAccount &&
                paymentSettings.accountInfo && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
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
                      <p className="text-sm text-red-700 font-medium">
                        ⚠️ La cuenta no está activa
                      </p>
                    )}
                  </div>
                )}

              {/* Actions */}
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

          {/* Information Alert */}
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertDescription>
              <strong>Cómo funciona:</strong>
              <ul className="mt-2 space-y-1 text-sm">
                <li>• Los pagos van directamente a tu cuenta de MercadoPago</li>
                <li>• Pulse retiene automáticamente el 5% de comisión</li>
                <li>• Recibes el 95% del monto total de cada venta</li>
                <li>
                  • Puedes ver el detalle de cada transacción en tu panel de MP
                </li>
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
